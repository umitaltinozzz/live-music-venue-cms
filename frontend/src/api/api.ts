import axios from 'axios';
import { backendUrl } from '../config';

// API temel URL'si
const API_BASE_URL = `${backendUrl}/api/v1`;

// HTTPS dÃ¶nÃ¼ÅŸÃ¼mÃ¼nÃ¼ zorlayan yardÄ±mcÄ± fonksiyon
export const fixImageUrl = (url: string): string => {
  if (!url) return '';
  
  // EÄŸer tam URL ise ve http ile baÅŸlÄ±yorsa https'e dÃ¶nÃ¼ÅŸtÃ¼r
  if (url.startsWith('http://')) {
    return url.replace('http://', 'https://');
  }

  // EÄŸer gÃ¶receli bir yol ise (/ ile baÅŸlÄ±yorsa)
  if (url.startsWith('/')) {
    return url; // GÃ¶receli yollarÄ± deÄŸiÅŸtirmiyoruz
  }
  
  // DiÄŸer durumlar
  return url;
};

// Axios instance oluÅŸtur ve HTTPS'yi zorla
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000, // 15 saniye
  withCredentials: true, // CORS iÃ§in gerekli
});

// Ä°stek interceptor - HTTP'yi HTTPS'ye dÃ¶nÃ¼ÅŸtÃ¼r
api.interceptors.request.use((config) => {
  // URL'yi HTTPS'ye zorla
  if (config.url && config.url.startsWith('http://')) {
      config.url = config.url.replace('http://', 'https://');
    }
    
  // baseURL'yi HTTPS'ye zorla
  if (config.baseURL && config.baseURL.startsWith('http://')) {
    config.baseURL = config.baseURL.replace('http://', 'https://');
  }
  
  return config;
});

// YanÄ±t interceptor - API yanÄ±tlarÄ±ndaki HTTP URL'leri HTTPS'ye dÃ¶nÃ¼ÅŸtÃ¼r
api.interceptors.response.use((response) => {
  // EÄŸer yanÄ±t bir dizi veya nesne ise, iÃ§erisindeki URL'leri dÃ¼zelt
  if (response.data && typeof response.data === 'object') {
    const fixUrls = (obj: any): any => {
      if (!obj) return obj;
      
      if (Array.isArray(obj)) {
        return obj.map(item => fixUrls(item));
      }
      
      if (typeof obj === 'object') {
        const fixed: Record<string, any> = { ...obj };
        
        for (const key in fixed) {
          if (typeof fixed[key] === 'string' && fixed[key].startsWith('http://')) {
            fixed[key] = fixed[key].replace('http://', 'https://');
          } else if (typeof fixed[key] === 'object') {
            fixed[key] = fixUrls(fixed[key]);
          }
        }
        
        return fixed;
      }
      
      return obj;
    };
    
    response.data = fixUrls(response.data);
  }
  
  return response;
});

// Ä°letiÅŸim formu iÃ§in API fonksiyonu
export const submitContactForm = async (formData: {
  name: string;
  email: string;
  message: string;
}): Promise<any> => {
  try {
    const response = await api.post('/messages/', formData);
    return response.data;
  } catch (error) {
    console.error('Ä°letiÅŸim formu gÃ¶nderme hatasÄ±:', error);
    throw error;
  }
};

// Ana sayfa verilerini getiren fonksiyon
export const getHomeData = async (): Promise<any> => {
  try {
    const response = await api.get('/home/');
    return response;
  } catch (error) {
    console.error('Ana sayfa verileri alÄ±nÄ±rken hata:', error);
    throw error;
  }
};

// Etkinlikler
export const getEvents = async () => {
  return api.get('/events/');
};

export const getEventById = async (id: number) => {
  return api.get(`/events/${id}/`);
};

// SanatÃ§Ä±lar
export const getArtists = async () => {
  return api.get('/artists/');
};

export const getArtistById = async (id: number) => {
  return api.get(`/artists/${id}/`);
};

export default api; 
