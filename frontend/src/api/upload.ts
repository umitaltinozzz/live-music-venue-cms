import axios from 'axios';
import config from '../config';

// Endpoint URL'lerine trailing slash ekleyen yardÄ±mcÄ± fonksiyon
const ensureTrailingSlash = (url: string): string => {
  if (!url.endsWith('/')) {
    return `${url}/`;
  }
  return url;
};

// HTTP'yi HTTPS'e Ã§eviren yardÄ±mcÄ± fonksiyon
const ensureHttps = (url: string): string => {
  if (url.startsWith('http://')) {
    return url.replace('http://', 'https://');
  }
  return url;
};

// Dosya yÃ¼kleme fonksiyonu
export const uploadFile = async (file: File, folder: string = 'uploads') => {
  try {
    // FormData oluÅŸtur
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    
    // API URL'sini dÃ¼zenle
    const uploadUrl = ensureTrailingSlash(ensureHttps(`${config.apiUrl}/uploads`));
    console.log('Dosya yÃ¼kleme URL:', uploadUrl);
    
    const token = localStorage.getItem('token');
    // API Ã§aÄŸrÄ±sÄ± yap
    const response = await axios.post(
      uploadUrl,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      }
    );
    
    // Sonucu dÃ¶ndÃ¼r
    return response.data;
  } catch (error) {
    console.error('Dosya yÃ¼klenirken hata:', error);
    throw error;
  }
};

// SanatÃ§Ä± ekleme (iki adÄ±mlÄ±)
export const createArtistWithImage = async (name: string, imageFile: File | null) => {
  // 1. EÄŸer resim varsa Ã¶nce yÃ¼kle
  let imageUrl = '';
  if (imageFile) {
    try {
      const uploadResult = await uploadFile(imageFile, 'artists');
      imageUrl = uploadResult.file_url;
    } catch (error) {
      console.error('GÃ¶rsel yÃ¼klenirken hata:', error);
      throw error;
    }
  }
  
  // 2. SanatÃ§Ä± verisini gÃ¶nder
  try {
    // URL'yi dÃ¼zenle
    const artistApiUrl = ensureTrailingSlash(`${config.apiUrl}/artists/json`);
    console.log('SanatÃ§Ä± ekleme URL:', artistApiUrl);
    
    const token = localStorage.getItem('token');
    const response = await axios.post(artistApiUrl, {
      name,
      image_url: imageUrl
    }, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    
    return response.data;
  } catch (error) {
    console.error('SanatÃ§Ä± oluÅŸturulurken hata:', error);
    throw error;
  }
};

// SanatÃ§Ä± gÃ¼ncelleme (iki adÄ±mlÄ±)
export const updateArtistWithImage = async (
  id: number,
  name: string, 
  imageFile: File | null,
  keepExistingImage: boolean = true
) => {
  // 1. EÄŸer yeni resim varsa Ã¶nce yÃ¼kle
  let imageUrl = undefined;
  
  if (imageFile) {
    try {
      const uploadResult = await uploadFile(imageFile, 'artists');
      imageUrl = uploadResult.file_url;
    } catch (error) {
      console.error('GÃ¶rsel yÃ¼klenirken hata:', error);
      throw error;
    }
  } else if (!keepExistingImage) {
    // Resim silme durumu (boÅŸ string gÃ¶nder)
    imageUrl = '';
  }
  
  // 2. SanatÃ§Ä± verisini gÃ¼ncelle
  try {
    // Sadece deÄŸiÅŸen alanlarÄ± gÃ¶nder
    const updateData: any = { name };
    if (imageUrl !== undefined) {
      updateData.image_url = imageUrl;
    }
    
    // URL'yi dÃ¼zenle
    const artistApiUrl = ensureTrailingSlash(`${config.apiUrl}/artists/${id}/json`);
    console.log('SanatÃ§Ä± gÃ¼ncelleme URL:', artistApiUrl);
    
    const token = localStorage.getItem('token');
    const response = await axios.put(artistApiUrl, updateData, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    return response.data;
  } catch (error) {
    console.error('SanatÃ§Ä± gÃ¼ncellenirken hata:', error);
    throw error;
  }
};

// Etkinlik ekleme (iki adÄ±mlÄ±)
export const createEventWithImage = async (
  eventData: {
    title: string;
    artist: string;
    location: string;
    event_datetime: string;
    ticket_url?: string;
  }, 
  imageFile: File | null
) => {
  // 1. EÄŸer resim varsa Ã¶nce yÃ¼kle
  let imageUrl = '';
  if (imageFile) {
    try {
      const uploadResult = await uploadFile(imageFile, 'events');
      imageUrl = uploadResult.file_url;
    } catch (error) {
      console.error('GÃ¶rsel yÃ¼klenirken hata:', error);
      throw error;
    }
  }
  
  // 2. Etkinlik verisini gÃ¶nder
  try {
    // URL'yi dÃ¼zenle
    const eventApiUrl = ensureTrailingSlash(`${config.apiUrl}/events/json`);
    console.log('Etkinlik ekleme URL:', eventApiUrl);
    
    const token = localStorage.getItem('token');
    const response = await axios.post(eventApiUrl, {
      ...eventData,
      image_url: imageUrl
    }, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    
    return response.data;
  } catch (error) {
    console.error('Etkinlik oluÅŸturulurken hata:', error);
    throw error;
  }
};

// Etkinlik gÃ¼ncelleme (iki adÄ±mlÄ±)
export const updateEventWithImage = async (
  id: number,
  eventData: {
    title?: string;
    artist?: string;
    location?: string;
    event_datetime?: string;
    ticket_url?: string;
    image_url?: string;
  },
  imageFile: File | null,
  keepExistingImage: boolean = true
) => {
  // 1. EÄŸer yeni resim varsa Ã¶nce yÃ¼kle
  let imageUrl = undefined;
  
  if (imageFile) {
    try {
      const uploadResult = await uploadFile(imageFile, 'events');
      imageUrl = uploadResult.file_url;
    } catch (error) {
      console.error('GÃ¶rsel yÃ¼klenirken hata:', error);
      throw error;
    }
  } else if (!keepExistingImage) {
    // Resim silme durumu (boÅŸ string gÃ¶nder)
    imageUrl = '';
  }
  
  // 2. Etkinlik verisini gÃ¼ncelle
  try {
    const updateData = { ...eventData };
    if (imageUrl !== undefined) {
      updateData.image_url = imageUrl;
    }
    
    // URL'yi dÃ¼zenle
    const eventApiUrl = ensureTrailingSlash(`${config.apiUrl}/events/${id}/json`);
    console.log('Etkinlik gÃ¼ncelleme URL:', eventApiUrl);
    
    const token = localStorage.getItem('token');
    const response = await axios.put(eventApiUrl, updateData, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    return response.data;
  } catch (error) {
    console.error('Etkinlik gÃ¼ncellenirken hata:', error);
    throw error;
  }
};

// Hero medya ekleme/gÃ¼ncelleme (iki adÄ±mlÄ±)
export const uploadHeroMedia = async (
  mediaFile: File,
  mediaData: {
    display_order?: number;
    media_type?: string;
    is_mobile?: boolean;
    parent_id?: number;
  } = {}
) => {
  // FormData oluÅŸtur - multipart/form-data olarak gÃ¶nderilmeli
  try {
    console.log('Hero medya yÃ¼kleme baÅŸladÄ±. Dosya:', mediaFile.name, 'Boyut:', mediaFile.size);
    
    const formData = new FormData();
    
    // DosyayÄ± ekle
    formData.append('file', mediaFile);
    
    // Media type ekle - API bunu bekliyor (required)
    const mediaType = mediaData.media_type || (mediaFile.type.startsWith('video/') ? 'video' : 'image');
    formData.append('media_type', mediaType);
    
    // Display order ekle (optional)
    if (mediaData.display_order !== undefined) {
      formData.append('display_order', mediaData.display_order.toString());
    }
    
    // Mobil medya mÄ±?
    if (mediaData.is_mobile) {
      formData.append('is_mobile', 'true');
      console.log('Mobil medya olarak iÅŸaretlendi');
    }
    
    // Parent ID (mobil medyalar iÃ§in ana medyaya referans)
    if (mediaData.parent_id !== undefined) {
      formData.append('parent_id', mediaData.parent_id.toString());
      console.log('Parent ID eklendi:', mediaData.parent_id);
    }
    
    // FormData iÃ§eriÄŸini debug iÃ§in gÃ¶ster
    console.log('FormData iÃ§eriÄŸi:');
    for (let [key, value] of formData.entries()) {
      console.log(key, ':', typeof value === 'string' ? value : 'File');
    }
    
    // URL'yi dÃ¼zenle
    const heroMediaApiUrl = ensureTrailingSlash(`${config.apiUrl}/hero-media`);
    console.log('Hero medya ekleme URL:', heroMediaApiUrl);
    
    // API isteÄŸini yap ve sonucu bekle
    console.log('Hero medya API isteÄŸi gÃ¶nderiliyor...');
    const token = localStorage.getItem('token');
    const response = await axios.post(heroMediaApiUrl, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    });
    
    console.log('Hero medya API yanÄ±tÄ±:', response.data);
    return response.data;
  } catch (error) {
    console.error('Hero medya yÃ¼klenirken hata:', error);
    // DetaylÄ± hata bilgisi gÃ¶ster
    if (axios.isAxiosError(error) && error.response) {
      console.error('Hata detaylarÄ±:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
    }
    throw error;
  }
};

// Hero medya gÃ¼ncelleme
export const updateHeroMedia = async (
  id: number,
  mediaData: {
    title?: string;
    description?: string;
    is_active?: boolean;
    media_url?: string;
    media_type?: string;
  },
  mediaFile: File | null,
  keepExistingMedia: boolean = true
) => {
  // 1. EÄŸer yeni medya varsa Ã¶nce yÃ¼kle
  let mediaUrl = undefined;
  let mediaType = undefined;
  
  if (mediaFile) {
    try {
      console.log('Hero medya gÃ¼ncelleme: Yeni dosya yÃ¼kleniyor:', mediaFile.name);
      const uploadResult = await uploadFile(mediaFile, 'hero-media');
      console.log('Hero medya gÃ¼ncelleme: Dosya yÃ¼kleme sonucu:', uploadResult);
      mediaUrl = uploadResult.file_url;
      mediaType = mediaFile.type.startsWith('video/') ? 'video' : 'image';
    } catch (error) {
      console.error('Medya yÃ¼klenirken hata:', error);
      throw error;
    }
  } else if (!keepExistingMedia) {
    // Medya silme durumu (boÅŸ string gÃ¶nder)
    console.log('Hero medya gÃ¼ncelleme: Mevcut medya kaldÄ±rÄ±lÄ±yor');
    mediaUrl = '';
  }
  
  // 2. Hero medya verisini gÃ¼ncelle
  try {
    // FormData oluÅŸtur - multipart/form-data formatÄ±nda gÃ¶nderelim
    const formData = new FormData();
    
    // Mevcut verileri ekle
    if (mediaData.title !== undefined) formData.append('title', mediaData.title);
    if (mediaData.description !== undefined) formData.append('description', mediaData.description);
    if (mediaData.is_active !== undefined) formData.append('is_active', mediaData.is_active.toString());
    
    // Yeni medya bilgilerini ekle
    if (mediaUrl !== undefined) formData.append('media_url', mediaUrl);
    if (mediaType !== undefined) formData.append('media_type', mediaType);
    
    // FormData iÃ§eriÄŸini debug iÃ§in gÃ¶ster
    console.log('Hero medya gÃ¼ncelleme FormData iÃ§eriÄŸi:');
    for (let [key, value] of formData.entries()) {
      console.log(key, ':', value);
    }
    
    // URL'yi dÃ¼zenle
    const heroMediaApiUrl = ensureTrailingSlash(`${config.apiUrl}/hero-media/${id}`);
    console.log('Hero medya gÃ¼ncelleme URL:', heroMediaApiUrl);
    
    // API isteÄŸini yap
    console.log('Hero medya gÃ¼ncelleme isteÄŸi gÃ¶nderiliyor...');
    const token = localStorage.getItem('token');
    const response = await axios.put(heroMediaApiUrl, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    });
    
    console.log('Hero medya gÃ¼ncelleme API yanÄ±tÄ±:', response.data);
    return response.data;
  } catch (error) {
    console.error('Hero medya gÃ¼ncellenirken hata:', error);
    // DetaylÄ± hata bilgisi gÃ¶ster
    if (axios.isAxiosError(error) && error.response) {
      console.error('Hata detaylarÄ±:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
    }
    throw error;
  }
};

// Hero medya sÄ±ralamasÄ±nÄ± gÃ¼ncelleme
export const updateHeroMediaOrder = async (ids: number[]) => {
  try {
    // URL'yi dÃ¼zenle
    const heroMediaOrderApiUrl = ensureTrailingSlash(`${config.apiUrl}/hero-media/order`);
    console.log('Hero medya sÄ±ralama URL:', heroMediaOrderApiUrl);
    console.log('GÃ¶nderilecek ID dizisi:', ids);
    
    const token = localStorage.getItem('token');
    const response = await axios.put(heroMediaOrderApiUrl, ids, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    });
    
    
    
    console.log('SÄ±ralama API yanÄ±tÄ±:', response.data);
    return response.data;
  } catch (error) {
    console.error('Hero medya sÄ±ralamasÄ± gÃ¼ncellenirken hata:', error);
    // DetaylÄ± hata bilgisi gÃ¶ster
    if (axios.isAxiosError(error) && error.response) {
      console.error('Hata detaylarÄ±:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
    }
    throw error;
  }
};

export default {
  uploadFile,
  createArtistWithImage,
  updateArtistWithImage,
  createEventWithImage,
  updateEventWithImage,
  uploadHeroMedia,
  updateHeroMedia,
  updateHeroMediaOrder
}; 
