import { supabase } from './supabase';

export const getGymProfile = async (gymId: string) => {
  // Ejecutamos consultas paralelas a las tablas/vistas solicitadas
  const [gymRes, statsRes, athletesRes, recordsRes] = await Promise.all([
    supabase.from('gyms').select('*').eq('id', gymId).single(),
    supabase.from('gym_stats').select('*').eq('gym_id', gymId).maybeSingle(),
    supabase.from('users').select('*').eq('gym_id', gymId),
    supabase.from('records').select('*, exercises(name), users(email)').eq('gym_id', gymId).order('created_at', { ascending: false })
  ]);

  return {
    gym: gymRes.data,
    stats: statsRes.data,
    athletes: athletesRes.data || [],
    records: recordsRes.data || [],
  };
};
