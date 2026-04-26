import { supabase } from './supabase';

interface CreateRecordParams {
  exercise_id: string;
  weight: number;
  reps: number;
  video_url: string;
}

export const createRecord = async ({ exercise_id, weight, reps, video_url }: CreateRecordParams) => {
  // Obtener el user_id autenticado actual
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  
  if (userError || !user) {
    throw new Error('Debes estar logueado para crear un record.');
  }

  // Insertar en tabla records
  const { data, error } = await supabase
    .from('records')
    .insert([
      {
        user_id: user.id,
        exercise_id: exercise_id,
        weight_kg: weight, // Se asume mapeo al campo 'weight_kg' definido en la BD previamente
        reps: reps,        // Incluido tal como fue requerido en la tarea
        video_url: video_url,
        status: 'pending'
      }
    ])
    .select()
    .single();

  if (error) {
    console.error('Error creando el record:', error);
    throw error;
  }

  return data;
};
