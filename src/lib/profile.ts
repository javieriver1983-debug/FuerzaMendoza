import { supabase } from './supabase';

export const getMyProfile = async () => {
  // Obtener el usuario actualmente logueado
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Usuario no autenticado");

  // Hacer consultas en paralelo a las tablas requeridas
  const [userRes, statsRes, recordsRes, medalsRes] = await Promise.all([
    supabase.from('users').select('*').eq('id', user.id).single(),
    supabase.from('user_stats').select('*').eq('user_id', user.id).maybeSingle(),
    supabase.from('records').select('*, exercises(name)').eq('user_id', user.id).order('created_at', { ascending: false }),
    supabase.from('medals').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
  ]);

  return {
    user: userRes.data,
    stats: statsRes.data,
    records: recordsRes.data || [],
    medals: medalsRes.data || [],
  };
};
export const updateProfile = async (updates: { full_name?: string; avatar_url?: string; username?: string }) => {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Usuario no autenticado");

  const { error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', user.id);

  if (error) throw error;
};
