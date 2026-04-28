import { createClient } from '@supabase/supabase-js';
import { supabase as supabaseConfig } from '../config';

// Supabase istemcisini oluÅŸtur
const supabaseUrl = supabaseConfig.projectUrl;
const supabaseAnonKey = supabaseConfig.anonKey;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase URL veya Anon Key tanÄ±mlanmamÄ±ÅŸ!');
}

// Supabase client'Ä± oluÅŸtur
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * DosyayÄ± Supabase'e yÃ¼kler ve public URL'ini dÃ¶ndÃ¼rÃ¼r
 * @param {File} file - YÃ¼klenecek dosya
 * @param {string} folder - YÃ¼klenecek klasÃ¶r yolu
 * @returns {Promise<string|null>} Public URL veya null (hata durumunda)
 */
export const uploadFile = async (file: File, folder: string): Promise<string | null> => {
  try {
    // Dosya adÄ±nÄ± benzersiz hale getir (zaman damgasÄ± ve rastgele sayÄ±)
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.floor(Math.random() * 10000)}.${fileExt}`;
    const filePath = `${folder}/${fileName}`;

    // Supabase'e yÃ¼kle
    const { data, error } = await supabase.storage
      .from(supabaseConfig.usage.bucketName)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('Supabase yÃ¼kleme hatasÄ±:', error);
      return null;
    }

    // Public URL'i oluÅŸtur
    const { data: urlData } = supabase.storage
      .from(supabaseConfig.usage.bucketName)
      .getPublicUrl(data.path);

    return urlData.publicUrl;
  } catch (error) {
    console.error('Dosya yÃ¼kleme hatasÄ±:', error);
    return null;
  }
};

/**
 * URL'den dosya yolunu Ã§Ä±karÄ±r
 * @param {string} url - Dosya URL'i
 * @returns {string|null} Dosya yolu veya null
 */
export const getPathFromUrl = (url: string): string | null => {
  try {
    // bucket/path formatÄ±ndaki yolu Ã§Ä±kar
    const urlObj = new URL(url);
    const pathname = urlObj.pathname;
    
    // '/object/public/bucket_name/path/to/file' formatÄ±ndan 'path/to/file' kÄ±smÄ±nÄ± Ã§Ä±kar
    const parts = pathname.split('/');
    if (parts.length >= 5) {
      // bucket adÄ±nÄ± Ã§Ä±kar ve kalan yolu birleÅŸtir
      return parts.slice(4).join('/');
    }
    
    return null;
  } catch (error) {
    console.error('URL ayrÄ±ÅŸtÄ±rma hatasÄ±:', error);
    return null;
  }
};

/**
 * Supabase'den dosya siler
 * @param {string} url - Silinecek dosyanÄ±n URL'i
 * @returns {Promise<boolean>} BaÅŸarÄ±lÄ± ise true
 */
export const deleteFile = async (url: string): Promise<boolean> => {
  try {
    const filePath = getPathFromUrl(url);
    if (!filePath) return false;

    const { error } = await supabase.storage
      .from(supabaseConfig.usage.bucketName)
      .remove([filePath]);

    if (error) {
      console.error('Supabase silme hatasÄ±:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Dosya silme hatasÄ±:', error);
    return false;
  }
}; 
