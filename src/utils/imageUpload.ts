// utils/imageUpload.ts
import { supabase } from '../supabase/config';

export const uploadImage = async (file: File, path: string): Promise<string> => {
  try {
    // Check if user is authenticated
    const { data: { session }, error: authError } = await supabase.auth.getSession();
    
    if (authError || !session) {
      throw new Error('User not authenticated');
    }

    const { data, error } = await supabase.storage
      .from('incident-images')
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) throw error;

    const { data: publicData } = supabase.storage
      .from('incident-images')
      .getPublicUrl(data.path);

    return publicData.publicUrl;
  } catch (error: any) {
    console.error('Error uploading image:', error);
    throw error;
  }
};