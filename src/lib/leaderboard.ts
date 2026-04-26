import { supabase } from './supabase';

export const getLeaderboard = async (type: 'users' | 'gyms') => {
  if (type === 'users') return getUserLeaderboard();
  if (type === 'gyms') return getGymLeaderboard();
};

export const getUserLeaderboard = async () => {
  // 1. Obtener datos de la vista de ranking
  const { data: leaderboardData, error: leaderboardError } = await supabase
    .from('leaderboard_users')
    .select('*')
    .order('score', { ascending: false });

  if (leaderboardError) {
    console.error('Error obteniendo el ranking de usuarios:', leaderboardError);
    throw leaderboardError;
  }

  if (!leaderboardData || leaderboardData.length === 0) return [];

  // 2. Obtener detalles de los usuarios (nombre real, foto, gimnasio)
  const userIds = leaderboardData.map(item => item.user_id);
  const { data: userData } = await supabase
    .from('users')
    .select('id, email, username, full_name, avatar_url, gym_id, gyms(name)')
    .in('id', userIds);

  // 3. Obtener el mejor récord verificado de cada usuario
  const { data: recordsData } = await supabase
    .from('records')
    .select('user_id, weight_kg, reps, video_url, exercises(name)')
    .in('user_id', userIds)
    .eq('status', 'moderator_verified')
    .order('weight_kg', { ascending: false });

  // 4. Construir mapa de mejor récord por usuario
  const bestRecord: Record<string, any> = {};
  if (recordsData) {
    for (const r of recordsData) {
      if (!bestRecord[r.user_id]) {
        bestRecord[r.user_id] = r; // ya viene ordenado DESC, el primero es el mejor
      }
    }
  }

  // 5. Mezclar los datos
  const userMap = Object.fromEntries((userData || []).map(u => [u.id, u]));
  
  return leaderboardData.map(item => ({
    ...item,
    points: item.score,
    users: userMap[item.user_id] || null,
    best_record: bestRecord[item.user_id] || null,
    // Exponer video_url y exercise directamente para que PodiumItem los use
    video_url: bestRecord[item.user_id]?.video_url || null,
    exercise_name: bestRecord[item.user_id]?.exercises?.name || null,
    weight_kg: bestRecord[item.user_id]?.weight_kg || null,
  }));
};

export const getGymLeaderboard = async () => {
  const { data, error } = await supabase
    .from('gyms') // Fallback to gyms table since leaderboard_gyms view is missing
    .select('*')
    .limit(50);

  if (error) {
    console.error('Error obteniendo el ranking de gimnasios:', error);
    return []; // Return empty instead of throwing to keep UI stable
  }

  // Map to include points if missing, to avoid frontend crashes
  return data.map(gym => ({
    ...gym,
    points: gym.points || 0
  }));
};
