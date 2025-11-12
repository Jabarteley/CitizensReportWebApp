// utils/imageUpload.ts
import { supabase } from '../supabase/config';

export const uploadImage = async (file: File, path: string): Promise<string> => {
  try {
    const { data, error } = await supabase.storage
      .from('incident-images')  // Replace with your bucket name
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) throw error;

    const { data: publicData } = supabase.storage
      .from('incident-images')
      .getPublicUrl(data.path);

    return publicData.publicUrl;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
};