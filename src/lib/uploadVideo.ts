import { supabase } from './supabase';

export const uploadVideo = async (file: File): Promise<string> => {
  // 1. Restricción: solo MP4
  if (file.type !== 'video/mp4') {
    throw new Error('Solo se permiten videos en formato MP4.');
  }

  // 2. Restricción: max 10MB (10 * 1024 * 1024 bytes)
  const maxSizeInBytes = 10 * 1024 * 1024;
  if (file.size > maxSizeInBytes) {
    throw new Error('El archivo excede el tamaño máximo permitido de 10MB.');
  }

  // Obtener el usuario actual logueado
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error('Debes estar logueado para subir videos.');
  }

  // 3. Ruta: {user_id}/{timestamp}.mp4 dentro del bucket "videos"
  const timestamp = Date.now();
  const filePath = `${user.id}/${timestamp}.mp4`;

  // Subir al bucket
  const { error: uploadError } = await supabase.storage
    .from('videos')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    console.error('Error al subir el video a Storage:', uploadError);
    throw uploadError;
  }

  // 4. Retornar: video_url
  const { data: publicUrlData } = supabase.storage
    .from('videos')
    .getPublicUrl(filePath);

  return publicUrlData.publicUrl;
};
