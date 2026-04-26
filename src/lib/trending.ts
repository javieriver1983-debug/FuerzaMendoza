import { supabase } from './supabase';

export const getTrendingRecords = async () => {
  const { data, error } = await supabase
    .from('records')
    .select(`
      id, weight_kg, video_url, status, created_at,
      users ( email ), exercises ( name ),
      likes ( user_id )
    `)
    .eq('status', 'moderator_verified');

  if (error) throw error;

  // Calculamos Top Likes (ordenamos por cantidad de likes en memoria para evitar RPC complejos por ahora)
  const mostLiked = [...data].sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0)).slice(0, 10);
  
  // Recientes (ordenamos por fecha)
  const recent = [...data].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 10);
  
  // Más Vistos (Si la columna views no existe aún en BD, usamos los likes + aleatoriedad controlada temporalmente como fallback)
  const mostViewed = [...data].sort((a, b) => {
    const viewsA = (a as any).views ?? (a.likes?.length || 0) * 3;
    const viewsB = (b as any).views ?? (b.likes?.length || 0) * 3;
    return viewsB - viewsA;
  }).slice(0, 10);

  return { mostLiked, recent, mostViewed };
};
