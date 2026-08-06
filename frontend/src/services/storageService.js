import { supabase } from '../lib/supabase';

const BUCKET_NAME = import.meta.env.VITE_STORAGE_BUCKET || 'survey-assets';

export const storageService = {
  /**
   * Upload file attachment to Supabase Storage bucket
   */
  uploadFile: async (file, path = 'survey-attachments') => {
    if (!supabase?.storage) {
      throw new Error('Supabase Storage client unavailable.');
    }

    if (!file?.name) {
      throw new Error('Invalid file object provided for upload.');
    }

    const fileExt = file.name.split('.').pop() || 'png';
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const filePath = `${path}/${fileName}`;

    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (error) {
      throw error;
    }

    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    return {
      path: data?.path || filePath,
      publicUrl: publicUrlData?.publicUrl,
    };
  },
};
