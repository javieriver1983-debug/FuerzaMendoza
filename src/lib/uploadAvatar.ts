import { supabase } from './supabase';

export const uploadAvatar = async (file: File): Promise<string> => {
  // 1. Restricción: imágenes
  if (!file.type.startsWith('image/')) {
    throw new Error('Solo se permiten archivos de imagen.');
  }

  // 2. Restricción: max 2MB
  const maxSizeInBytes = 2 * 1024 * 1024;
  if (file.size > maxSizeInBytes) {
    throw new Error('La imagen excede el tamaño máximo permitido de 2MB.');
  }

  // Obtener el usuario actual logueado
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error('Debes estar logueado para subir fotos.');
  }

  // 3. Ruta: avatars/{user_id}/{timestamp}.ext dentro del bucket "videos"
  const timestamp = Date.now();
  const fileExt = file.name.split('.').pop();
  const filePath = `avatars/${user.id}/${timestamp}.${fileExt}`;

  // Subir al bucket "videos" (usándolo como general por ahora)
  const { error: uploadError } = await supabase.storage
    .from('videos')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    console.error('Error al subir el avatar a Storage:', uploadError);
    throw uploadError;
  }

  // 4. Retornar: public_url
  const { data: publicUrlData } = supabase.storage
    .from('videos')
    .getPublicUrl(filePath);

  return publicUrlData.publicUrl;
};
