import { supabase } from './supabase';

export const getRecords = async (feedType: 'global' | 'following' = 'global') => {
  let followingIds: string[] = [];

  if (feedType === 'following') {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("no user");
      const { data: follows } = await supabase
        .from('followers')
        .select('target_user_id')
        .eq('follower_id', user.id);
      if (!follows || follows.length === 0) return [];
      followingIds = follows.map(f => f.target_user_id);
    } catch {
      return []; // tabla followers no existe aún
    }
  }

  let query = supabase
    .from('records')
    .select(`
      id,
      user_id,
      weight_kg,
      reps,
      video_url,
      status,
      created_at,
      users!records_user_id_fkey ( id, email, full_name, username, avatar_url, gym_id, gyms ( name, logo_url ) ),
      exercises ( name ),
      likes ( user_id ),
      comments ( id, content, created_at, users!comments_user_id_fkey ( email, full_name, username ) )
    `)
    .eq('status', 'moderator_verified')
    .order('created_at', { ascending: false })
    .limit(20);

  if (feedType === 'following' && followingIds.length > 0) {
    query = query.in('user_id', followingIds);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error fetching records:', error);
    // Si falla el join complejo, intentar query simplificada
    const { data: simple, error: e2 } = await supabase
      .from('records')
      .select('id, user_id, weight_kg, reps, video_url, status, created_at, exercises(name), likes(user_id), comments(id, content)')
      .eq('status', 'moderator_verified')
      .order('created_at', { ascending: false })
      .limit(20);
    if (e2) throw e2;
    return simple || [];
  }

  return data || [];
};

export const getMyFollows = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await supabase.from('followers').select('target_user_id').eq('follower_id', user.id);
  return (data || []).map(f => f.target_user_id);
};

export const toggleFollowUser = async (targetUserId: string, isFollowing: boolean) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Usuario no autenticado');
  if (user.id === targetUserId) return; // No puede seguirse a sí mismo

  if (isFollowing) {
    await supabase.from('followers').delete().match({ follower_id: user.id, target_user_id: targetUserId });
  } else {
    await supabase.from('followers').insert({ follower_id: user.id, target_user_id: targetUserId });
  }
};

export const toggleLike = async (recordId: string, isLiked: boolean) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Usuario no autenticado');

  if (isLiked) {
    await supabase.from('likes').delete().match({ user_id: user.id, record_id: recordId });
  } else {
    await supabase.from('likes').insert({ user_id: user.id, record_id: recordId });
  }
};

export const addComment = async (recordId: string, content: string) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Usuario no autenticado');

  const { data, error } = await supabase
    .from('comments')
    .insert({ user_id: user.id, record_id: recordId, content })
    .select('*, users(email)')
    .single();

  if (error) throw error;
  return data;
};
