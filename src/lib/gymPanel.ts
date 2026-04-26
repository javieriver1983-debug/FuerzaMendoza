import { supabase } from './supabase';

export const getPendingRecords = async () => {
  const { data, error } = await supabase
    .from('records')
    .select('*, users(email), exercises(name)')
    .eq('status', 'pending')
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data;
};

export const validateRecord = async (recordId: string, newStatus: string) => {
  const { data, error } = await supabase
    .from('records')
    .update({ status: newStatus })
    .eq('id', recordId);
    
  if (error) throw error;
  return data;
};
