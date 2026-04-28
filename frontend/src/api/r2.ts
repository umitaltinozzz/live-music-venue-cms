import axios from 'axios';
import { backendUrl } from '../config';

/**
 * DosyayÄ± R2'ye backend Ã¼zerinden yÃ¼kler
 * @param {File} file - YÃ¼klenecek dosya 
 * @param {string} folder - YÃ¼klenecek klasÃ¶r yolu (hero-media, artists, events vb.)
 * @returns {Promise<string|null>} Public URL veya null (hata durumunda)
 */
export const uploadFile = async (file: File, folder: string): Promise<string | null> => {
  try {
    // FormData oluÅŸtur
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const token = localStorage.getItem('token');
    // Backend'deki upload endpoint'ine gÃ¶nder
    const response = await axios.post(
      `${backendUrl}/api/v1/uploads/`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
      }
    );

    // Backend baÅŸarÄ±lÄ± bir yanÄ±t dÃ¶ndÃ¼rdÃ¼yse URL'i al
    if (response.data && response.data.file_url) {
      return response.data.file_url;
    }

    console.error('R2 yÃ¼kleme yanÄ±tÄ± geÃ§ersiz:', response.data);
    return null;
  } catch (error) {
    console.error('R2 dosya yÃ¼kleme hatasÄ±:', error);
    return null;
  }
};

/**
 * R2 URL'inden dosya yolunu Ã§Ä±karÄ±r
 * @param {string} url - R2 dosya URL'i
 * @returns {string|null} Dosya yolu veya null
 */
export const getPathFromUrl = (url: string): string | null => {
  try {
    // R2 Public URL'inden dosya yolunu Ã§Ä±kar (.r2.dev/ sonrasÄ±)
    if (url.includes('.r2.dev/')) {
      const parts = url.split('.r2.dev/');
      if (parts.length >= 2) {
        return parts[1]; // r2.dev/ sonrasÄ± olan kÄ±sÄ±m
      }
    }
    
    return null;
  } catch (error) {
    console.error('R2 URL ayrÄ±ÅŸtÄ±rma hatasÄ±:', error);
    return null;
  }
};

/**
 * Backendden R2 dosyasÄ± silmesini ister
 * @param {string} url - Silinecek dosyanÄ±n URL'i 
 * @returns {Promise<boolean>} BaÅŸarÄ±lÄ± ise true
 */
export const deleteFile = async (url: string): Promise<boolean> => {
  try {
    const token = localStorage.getItem('token');
    // Backend'e silme isteÄŸi gÃ¶nder
    const response = await axios.delete(`${backendUrl}/api/v1/uploads/`, {
      data: { file_url: url },
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });

    return response.status === 200;
  } catch (error) {
    console.error('R2 dosya silme hatasÄ±:', error);
    return false;
  }
}; 
