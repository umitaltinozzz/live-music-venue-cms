import React, { useState, useEffect, ChangeEvent } from 'react';
import FileUploader from '../../components/admin/FileUploader';
import AdminButton from '../../components/admin/AdminButton';
import { HeroMedia } from '../../components/sections/Hero';
import axios from 'axios';
import config from '../../config';
import { fixImageUrl } from '../../api/api';

// Admin panelde kullanÄ±lacak geniÅŸletilmiÅŸ HeroMedia tipi
interface AdminHeroMedia extends HeroMedia {
  displayOrder?: number;
}

// API'den gelen HeroMedia formatÄ± (yeni API ÅŸemasÄ±na gÃ¶re gÃ¼ncellendi)
interface BackendHeroMedia {
  id: number;
  media_type: 'image' | 'video';
  media_url: string;
  mobil_media_type?: 'image' | 'video';
  mobil_media_url?: string;
  display_order: number;
  created_at: string;
}

// GÃ¶rsel URL'sini tam yola Ã§eviren fonksiyon
const getFullImageUrl = (imageUrl: string | undefined): string => {
  if (!imageUrl) return '';
  return fixImageUrl(imageUrl);
};

// GeÃ§ici olarak kullanÄ±cÄ±nÄ±n seÃ§tiÄŸi dosyalarÄ± tutan tÃ¼r
interface PendingMedia {
  desktopFile: File | null;
  desktopPreview: string | null;
  mobileFile: File | null;
  mobilePreview: string | null;
}

const HeroManager: React.FC = () => {
  // Hero medya listesi
  const [mediaItems, setMediaItems] = useState<AdminHeroMedia[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [activeMediaType, setActiveMediaType] = useState<'image' | 'video'>('image');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Yeni eklenen: Bekleyen medya dosyalarÄ±nÄ± tutan state
  const [pendingMedia, setPendingMedia] = useState<PendingMedia>({
    desktopFile: null,
    desktopPreview: null,
    mobileFile: null,
    mobilePreview: null
  });

  // Media verilerini yÃ¼kle
  useEffect(() => {
    fetchHeroMedia();
  }, []);

  const fetchHeroMedia = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Backend API'den hero media Ã¶ÄŸelerini al
      const response = await axios.get(`${config.apiUrl}/hero-media`);
      
      // Debugging iÃ§in API yanÄ±tÄ±nÄ± konsola yazdÄ±r
      console.log('Hero Media API yanÄ±tÄ±:', response.data);
      
      // API yanÄ±tÄ±nÄ± kontrol et - yanÄ±t birden fazla formatta olabilir
      const responseData = response.data;
      let mediaItems: BackendHeroMedia[] = [];
      
      // Ä°lgili verileri Ã§Ä±karmaya Ã§alÄ±ÅŸ
      if (Array.isArray(responseData)) {
        // YanÄ±t doÄŸrudan bir dizi ise
        mediaItems = responseData;
      } else if (responseData && typeof responseData === 'object') {
        // YanÄ±t bir nesne ise ve results/data/items gibi bir alan iÃ§erebilir
        if (Array.isArray(responseData.results)) {
          mediaItems = responseData.results;
        } else if (Array.isArray(responseData.data)) {
          mediaItems = responseData.data;
        } else if (Array.isArray(responseData.items)) {
          mediaItems = responseData.items;
        } else {
          // DiÄŸer formatlarÄ± deneyebiliriz
          const possibleArrayProperty = Object.keys(responseData).find(
            key => Array.isArray(responseData[key])
          );
          
          if (possibleArrayProperty) {
            mediaItems = responseData[possibleArrayProperty];
          }
        }
      }
      
      // Veri bulunabildiyse, dÃ¶nÃ¼ÅŸtÃ¼r
      if (mediaItems && mediaItems.length > 0) {
        console.log('Ä°ÅŸlenecek medya Ã¶ÄŸeleri:', mediaItems);
        
        const transformedMedia: AdminHeroMedia[] = mediaItems.map(item => {
          // Her bir Ã¶ÄŸenin gerekli alanlarÄ± var mÄ± kontrol et
          if (!item) {
            console.error('GeÃ§ersiz medya Ã¶ÄŸesi:', item);
            return null;
          }
          
          console.log('DÃ¶nÃ¼ÅŸtÃ¼rÃ¼lecek medya Ã¶ÄŸesi:', item);
          
          return {
            id: item.id?.toString() || 'temp-' + Math.random().toString(36).substr(2, 9),
            mediaSource: {
              type: item.media_type || 'image',
              src: getFullImageUrl(item.media_url || '')
            },
            mobilMediaSource: item.mobil_media_url ? {
              type: item.mobil_media_type || item.media_type || 'image',
              src: getFullImageUrl(item.mobil_media_url)
            } : undefined,
            displayOrder: item.display_order || 0
          };
        }).filter(Boolean) as AdminHeroMedia[]; // null deÄŸerleri filtrele
        
        console.log('DÃ¶nÃ¼ÅŸtÃ¼rÃ¼lmÃ¼ÅŸ medya:', transformedMedia);
        setMediaItems(transformedMedia);
      } else {
        // Backend'den veri gelmezse boÅŸ dizi kullan
        console.warn('API yanÄ±tÄ±nda kullanÄ±labilir veri bulunamadÄ±');
        setMediaItems([]);
      }
    } catch (error) {
      console.error('Hero media verileri alÄ±nÄ±rken hata:', error);
      setError('Hero slider verileri yÃ¼klenemedi. LÃ¼tfen daha sonra tekrar deneyin.');
      
      // Hata durumunda da boÅŸ dizi kullan
      setMediaItems([]);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Medya tÃ¼rÃ¼ deÄŸiÅŸtiÄŸinde
  const handleMediaTypeChange = (type: 'image' | 'video') => {
    setActiveMediaType(type);
    // Medya tÃ¼rÃ¼ deÄŸiÅŸtiÄŸinde bekleyen medya seÃ§imlerini sÄ±fÄ±rla
    setPendingMedia({
      desktopFile: null,
      desktopPreview: null,
      mobileFile: null,
      mobilePreview: null
    });
  };
  
  // Dosya seÃ§imi - artÄ±k hemen yÃ¼kleme yapmayacak, sadece state'e kaydedecek
  const handleFileChange = (file: File | null, previewUrl: string | null, isMobile = false) => {
    if (file && previewUrl) {
      if (isMobile) {
        setPendingMedia(prev => ({
          ...prev,
          mobileFile: file,
          mobilePreview: previewUrl
        }));
      } else {
        setPendingMedia(prev => ({
          ...prev,
          desktopFile: file,
          desktopPreview: previewUrl
        }));
      }
    }
  };
  
  // Mobil dosya seÃ§imi
  const handleMobileFileChange = (file: File | null, previewUrl: string | null) => {
    handleFileChange(file, previewUrl, true);
  };

  // Ä°ki dosyayÄ± birlikte yÃ¼kle - yeni eklenen fonksiyon
  const handleUploadBothMedia = async () => {
    const { desktopFile, mobileFile } = pendingMedia;
    
    if (!desktopFile) {
      setError('LÃ¼tfen Ã¶nce masaÃ¼stÃ¼ medya dosyasÄ±nÄ± seÃ§in.');
      return;
    }

    setIsSaving(true);
    setError(null);
    
    try {
      // upload.ts iÃ§inden fonksiyonlarÄ± iÃ§e aktar
      const { uploadHeroMedia } = await import('../../api/upload');
      
      // Hero medya verilerini hazÄ±rla
      const mediaData = {
        media_type: desktopFile.type.startsWith('video/') ? 'video' : 'image',
        is_mobile: false, // Ana medya her zaman masaÃ¼stÃ¼
        display_order: mediaItems.length > 0 ? mediaItems.length : 0, // Son sÄ±raya ekle
      };
      
      // Ã–nce masaÃ¼stÃ¼ dosyasÄ±nÄ± yÃ¼kle
      console.log('MasaÃ¼stÃ¼ medya yÃ¼kleniyor...');
      const result = await uploadHeroMedia(desktopFile, mediaData);
      
      // Sonucu kontrol et ve masaÃ¼stÃ¼ yÃ¼klemesi baÅŸarÄ±lÄ±ysa
      if (result && result.id) {
        console.log('MasaÃ¼stÃ¼ medya yÃ¼klendi:', result);
        
        // EÄŸer mobil dosya da seÃ§ildiyse, onu da yÃ¼kle ve ana kayda baÄŸla
        if (mobileFile) {
          try {
            console.log(`Mobil medya yÃ¼kleniyor - ID ${result.id} kaydÄ±na eklenecek...`);
            
            // Mobil medya iÃ§in FormData oluÅŸtur
            const formData = new FormData();
            formData.append('file', mobileFile);
            formData.append('media_type', mobileFile.type.startsWith('video/') ? 'video' : 'image');
            
            // DoÄŸrudan backend'in /{id}/mobile endpoint'ine gÃ¶nder
            const mobileResponse = await axios.post(
              `${config.apiUrl}/hero-media/${result.id}/mobile`, 
              formData, 
              {
                headers: { 'Content-Type': 'multipart/form-data' }
              }
            );
            
            console.log('Mobil medya yÃ¼klendi:', mobileResponse.data);
          } catch (mobileError) {
            console.error('Mobil medya yÃ¼kleme hatasÄ±:', mobileError);
            // Mobil yÃ¼kleme baÅŸarÄ±sÄ±z olsa bile ana gÃ¶rsel yÃ¼klendi, sadece uyarÄ± gÃ¶ster
            setError('Mobil medya yÃ¼klenirken hata oluÅŸtu ancak masaÃ¼stÃ¼ medya kaydedildi.');
          }
        }
        
        // BaÅŸarÄ± mesajÄ±
        setSuccessMessage('Medya baÅŸarÄ±yla yÃ¼klendi!');
        setTimeout(() => setSuccessMessage(null), 3000);
        
        // YÃ¼kleme sonrasÄ± state'i temizle
        setPendingMedia({
          desktopFile: null,
          desktopPreview: null,
          mobileFile: null,
          mobilePreview: null
        });
        
        // Medya listesini gÃ¼ncelle
        fetchHeroMedia();
      } else {
        console.error('Medya yÃ¼klemesi yanÄ±tÄ± geÃ§ersiz:', result);
        setError('Medya yÃ¼kleme yanÄ±tÄ± geÃ§ersiz. LÃ¼tfen tekrar deneyin.');
      }
    } catch (error) {
      console.error('Medya yÃ¼kleme hatasÄ±:', error);
      setError('Medya yÃ¼klenirken bir hata oluÅŸtu. LÃ¼tfen tekrar deneyin.');
    } finally {
      setIsSaving(false);
    }
  };
  
  // Tek bir yeni medya yÃ¼kleme (eski yÃ¶ntem, bazÄ± durumlarda hala kullanÄ±labilir)
  const handleUploadNewMedia = async (file: File, isMobile = false) => {
    if (!file) return;
    
    setIsSaving(true);
    setError(null);
    
    try {
      // upload.ts iÃ§inden fonksiyonlarÄ± iÃ§e aktar
      const { uploadHeroMedia } = await import('../../api/upload');
      
      // Hero medya verilerini hazÄ±rla - yeni API ÅŸemasÄ±na gÃ¶re
      const mediaData = {
        media_type: file.type.startsWith('video/') ? 'video' : 'image',
        is_mobile: isMobile,
        display_order: mediaItems.length > 0 ? mediaItems.length : 0, // Son sÄ±raya ekle
      };
      
      // MedyayÄ± yÃ¼kle
      const result = await uploadHeroMedia(file, mediaData);
      
      // Debugging iÃ§in sonucu konsola yazdÄ±r
      console.log('Upload sonucu:', result);
      
      // Sonucu kontrol et
      if (result) {
        // DÃ¶nÃ¼ÅŸ deÄŸeri farklÄ± olabilir, kontrol ediyoruz
        let mediaId, mediaUrl, mediaType, mobilMediaUrl, mobilMediaType, displayOrder, createdAt;
        
        if (typeof result === 'object') {
          // Nesne yapÄ±sÄ±nÄ± kontrol et - yeni API ÅŸemasÄ±na gÃ¶re
          mediaId = result.id;
          mediaUrl = result.media_url;
          mediaType = result.media_type;
          mobilMediaUrl = result.mobil_media_url;
          mobilMediaType = result.mobil_media_type;
          displayOrder = result.display_order;
          createdAt = result.created_at;
        }
        
        // Gerekli bilgileri elde edebildik mi?
        if (mediaId !== undefined && mediaUrl) {
          // Medya Ã¶ÄŸesini listeye ekle
          const newItem: AdminHeroMedia = {
            id: mediaId.toString(),
            mediaSource: {
              type: mediaType || 'image',
              src: getFullImageUrl(mediaUrl)
            },
            ...(mobilMediaUrl && {
              mobilMediaSource: {
                type: mobilMediaType || mediaType || 'image',
                src: getFullImageUrl(mobilMediaUrl)
              }
            }),
            displayOrder: displayOrder || 0
          };
          
          console.log('Eklenecek yeni medya Ã¶ÄŸesi:', newItem);
          setMediaItems([...mediaItems, newItem]);
          setSuccessMessage('Medya baÅŸarÄ±yla yÃ¼klendi!');
          
          setTimeout(() => {
            setSuccessMessage(null);
          }, 3000);
          
          // BaÅŸarÄ±lÄ± yÃ¼klemeden sonra verilerimizi yenileyelim
          fetchHeroMedia();
        } else {
          console.error('Medya yÃ¼klemesi baÅŸarÄ±lÄ± oldu ancak gerekli veriler eksik:', result);
          setError('Medya yÃ¼klendi ancak bilgiler eksik. LÃ¼tfen sayfayÄ± yenileyip tekrar deneyin.');
        }
      } else {
        console.error('Medya yÃ¼klemesi yanÄ±tÄ± geÃ§ersiz:', result);
        setError('Medya yÃ¼kleme yanÄ±tÄ± geÃ§ersiz. LÃ¼tfen tekrar deneyin.');
      }
    } catch (error) {
      console.error('Medya yÃ¼kleme hatasÄ±:', error);
      setError('Medya yÃ¼klenirken bir hata oluÅŸtu. LÃ¼tfen tekrar deneyin.');
    } finally {
      setIsSaving(false);
    }
  };
  
  // Medya sil
  const handleRemoveMedia = async (id: string) => {
    if (confirm('Bu medyayÄ± silmek istediÄŸinizden emin misiniz?')) {
      setIsSaving(true);
      try {
        if (!isNaN(Number(id))) {
          const token = localStorage.getItem('token');
          await axios.delete(`${config.apiUrl}/hero-media/${id}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          });
        }
        setMediaItems(mediaItems.filter(item => item.id !== id));
        setSuccessMessage('Medya kaldÄ±rÄ±ldÄ±.');
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (error) {
        console.error('Medya silme hatasÄ±:', error);
        setError('Medya silinirken bir hata oluÅŸtu. LÃ¼tfen tekrar deneyin.');
      } finally {
        setIsSaving(false);
      }
    }
  };
  
  // SÄ±ralamayÄ± deÄŸiÅŸtir (yukarÄ± taÅŸÄ±)
  const moveItemUp = (index: number) => {
    if (index <= 0) return; // Ä°lk Ã¶ÄŸe zaten en Ã¼stte, hareket etmez
    
    const newMediaItems = [...mediaItems];
    const item = newMediaItems[index];
    newMediaItems[index] = newMediaItems[index - 1];
    newMediaItems[index - 1] = item;
    
    setMediaItems(newMediaItems);
    setSuccessMessage('SÄ±ralama gÃ¼ncellendi. Kaydetmeyi unutmayÄ±n!');
    setTimeout(() => setSuccessMessage(null), 3000);
  };
  
  // SÄ±ralamayÄ± deÄŸiÅŸtir (aÅŸaÄŸÄ± taÅŸÄ±)
  const moveItemDown = (index: number) => {
    if (index >= mediaItems.length - 1) return; // Son Ã¶ÄŸe zaten en altta, hareket etmez
    
    const newMediaItems = [...mediaItems];
    const item = newMediaItems[index];
    newMediaItems[index] = newMediaItems[index + 1];
    newMediaItems[index + 1] = item;
    
    setMediaItems(newMediaItems);
    setSuccessMessage('SÄ±ralama gÃ¼ncellendi. Kaydetmeyi unutmayÄ±n!');
    setTimeout(() => setSuccessMessage(null), 3000);
  };
  
  // TÃ¼m deÄŸiÅŸiklikleri kaydet
  const handleSaveAll = async () => {
    setIsSaving(true);
    setError(null);
    
    try {
      // upload.ts iÃ§inden fonksiyonlarÄ± iÃ§e aktar
      const { updateHeroMedia, updateHeroMediaOrder } = await import('../../api/upload');
      
      // Her bir medya Ã¶ÄŸesi iÃ§in backend'e kaydet
      for (const item of mediaItems) {
        // EÄŸer ID sayÄ± ise (backend'de kayÄ±tlÄ±ysa), gÃ¼ncelle
        if (!isNaN(Number(item.id))) {
          // Hero medya verilerini hazÄ±rla
          const mediaData = {
            is_active: true,
          };
          
          // GÃ¼ncelleme iÅŸlemi (dosya olmadan)
          await updateHeroMedia(Number(item.id), mediaData, null, true);
        }
      }
      
      // Medya sÄ±ralamasÄ±nÄ± da gÃ¼ncelle
      const mediaIds = mediaItems
        .map(item => Number(item.id))
        .filter(id => !isNaN(id)); // Sadece sayÄ±sal ID'leri al
      
      if (mediaIds.length > 0) {
        await updateHeroMediaOrder(mediaIds);
      }
      
      // BaÅŸarÄ± mesajÄ±
      setSuccessMessage('TÃ¼m deÄŸiÅŸiklikler baÅŸarÄ±yla kaydedildi!');
      setTimeout(() => setSuccessMessage(null), 3000);
      
      // Hero medya verilerini yeniden yÃ¼kle
      fetchHeroMedia();
    } catch (error) {
      console.error('Kaydetme hatasÄ±:', error);
      setError('DeÄŸiÅŸiklikler kaydedilirken bir hata oluÅŸtu. LÃ¼tfen tekrar deneyin.');
    } finally {
      setIsSaving(false);
    }
  };

  // Medya Ã¶ÄŸesi gÃ¼ncelleme
  const handleUpdateMediaItem = (id: string, updates: Partial<Omit<AdminHeroMedia, 'id' | 'mediaSource'>> & {
    mediaSource?: Partial<AdminHeroMedia['mediaSource']>
  }) => {
    const updatedItems = mediaItems.map(item => {
      if (item.id !== id) return item;
      
      const updatedItem = { ...item, ...updates } as AdminHeroMedia;
      
      if (updates.mediaSource) {
        updatedItem.mediaSource = {
          ...item.mediaSource,
          ...updates.mediaSource
        };
      }
      
      return updatedItem;
    });
    
    setMediaItems(updatedItems);
  };

  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-6">Hero Slider YÃ¶netimi</h1>
      
      {/* Bildirimler */}
      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded">
          {error}
        </div>
      )}
      
      {successMessage && (
        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-6 rounded">
          {successMessage}
        </div>
      )}
      
      {/* Medya TÃ¼rÃ¼ SeÃ§ici */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Medya TÃ¼rÃ¼</h2>
        <div className="flex space-x-4">
          <AdminButton
            onClick={() => handleMediaTypeChange('image')}
            colorScheme={activeMediaType === 'image' ? 'blue' : 'gray'}
          >
            GÃ¶rsel
          </AdminButton>
          <AdminButton
            onClick={() => handleMediaTypeChange('video')}
            colorScheme={activeMediaType === 'video' ? 'blue' : 'gray'}
          >
            Video
          </AdminButton>
        </div>
      </div>
      
      {/* Dosya YÃ¼kleyici */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Yeni Medya Ekle</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-md font-medium mb-2">MasaÃ¼stÃ¼ {activeMediaType === 'image' ? 'GÃ¶rsel' : 'Video'}</h3>
            <FileUploader
              accept={activeMediaType === 'image' ? 'image/*' : 'video/*'}
              onChange={handleFileChange}
              label={`MasaÃ¼stÃ¼ iÃ§in ${activeMediaType === 'image' ? 'gÃ¶rsel' : 'video'} yÃ¼klemek iÃ§in tÄ±klayÄ±n veya sÃ¼rÃ¼kleyin`}
            />
            {pendingMedia.desktopPreview && (
              <div className="mt-2 p-2 bg-gray-100 dark:bg-gray-700 rounded">
                <p className="text-xs text-green-600 dark:text-green-400">MasaÃ¼stÃ¼ medya seÃ§ildi</p>
              </div>
            )}
          </div>
          
          <div>
            <h3 className="text-md font-medium mb-2">Mobil {activeMediaType === 'image' ? 'GÃ¶rsel' : 'Video'}</h3>
            <FileUploader
              accept={activeMediaType === 'image' ? 'image/*' : 'video/*'}
              onChange={handleMobileFileChange}
              label={`Mobil iÃ§in ${activeMediaType === 'image' ? 'gÃ¶rsel' : 'video'} yÃ¼klemek iÃ§in tÄ±klayÄ±n veya sÃ¼rÃ¼kleyin`}
            />
            {pendingMedia.mobilePreview && (
              <div className="mt-2 p-2 bg-gray-100 dark:bg-gray-700 rounded">
                <p className="text-xs text-green-600 dark:text-green-400">Mobil medya seÃ§ildi</p>
              </div>
            )}
            <p className="text-xs text-gray-500 mt-2">
              Mobil cihazlar iÃ§in Ã¶zel bir {activeMediaType === 'image' ? 'gÃ¶rsel' : 'video'} eklemek isteÄŸe baÄŸlÄ±dÄ±r. 
              Eklenmezse masaÃ¼stÃ¼ {activeMediaType === 'image' ? 'gÃ¶rseli' : 'videosu'} kullanÄ±lÄ±r.
            </p>
          </div>
        </div>
        
        {/* Yeni: YÃ¼kleme Butonu - medyalar seÃ§ildiyse gÃ¶rÃ¼nÃ¼r */}
        {(pendingMedia.desktopFile || pendingMedia.mobileFile) && (
          <div className="mt-4 flex justify-end">
            <AdminButton
              onClick={handleUploadBothMedia}
              colorScheme="green"
              disabled={isSaving || !pendingMedia.desktopFile}
              isLoading={isSaving}
            >
              SeÃ§ilen MedyalarÄ± YÃ¼kle
            </AdminButton>
          </div>
        )}
      </div>
      
      {/* Medya Listesi */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-4">Mevcut Medyalar</h2>
        
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : mediaItems.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>HenÃ¼z hiÃ§ medya eklenmemiÅŸ. Yeni medya ekleyerek baÅŸlayÄ±n.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {mediaItems.map((item, index) => (
              <div 
                key={item.id}
                className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg border border-gray-200 dark:border-gray-600 flex flex-col md:flex-row gap-4"
              >
                {/* Medya Ã¶nizleme */}
                <div className="w-full md:w-48 h-32 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0 relative">
                  <div className="grid grid-cols-2 h-full">
                    <div className="border-r border-gray-300 relative">
                      <span className="absolute top-0 left-0 bg-black/60 text-xs text-white px-1 z-10">MasaÃ¼stÃ¼</span>
                      {item.mediaSource.type === 'video' ? (
                        <video 
                          src={item.mediaSource.src || ''} 
                          className="w-full h-full object-cover"
                          muted
                          playsInline
                          controls
                        />
                      ) : (
                        <img 
                          src={item.mediaSource.src || ''} 
                          alt={`Slide ${index + 1}`}
                          className="w-full h-full object-cover" 
                        />
                      )}
                    </div>
                    <div className="relative">
                      <span className="absolute top-0 left-0 bg-black/60 text-xs text-white px-1 z-10">Mobil</span>
                      {item.mobilMediaSource ? (
                        item.mobilMediaSource.type === 'video' ? (
                          <video 
                            src={item.mobilMediaSource.src || ''} 
                            className="w-full h-full object-cover"
                            muted
                            playsInline
                            controls
                          />
                        ) : (
                          <img 
                            src={item.mobilMediaSource.src || ''} 
                            alt={`Mobile Slide ${index + 1}`}
                            className="w-full h-full object-cover" 
                          />
                        )
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 text-xs">
                          <div className="text-center p-1">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mx-auto mb-1">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
                            </svg>
                            Mobil gÃ¶rsel yok
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* SÄ±ralama dÃ¼ÄŸmeleri */}
                  <div className="absolute right-2 top-2 flex flex-col space-y-1 z-10">
                    <button 
                      onClick={() => moveItemUp(index)}
                      disabled={index === 0}
                      className={`bg-black bg-opacity-50 hover:bg-opacity-70 p-1 rounded text-white ${index === 0 ? 'opacity-30' : ''}`}>
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" />
                      </svg>
                    </button>
                    <button 
                      onClick={() => moveItemDown(index)}
                      disabled={index === mediaItems.length - 1}
                      className={`bg-black bg-opacity-50 hover:bg-opacity-70 p-1 rounded text-white ${index === mediaItems.length - 1 ? 'opacity-30' : ''}`}>
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                      </svg>
                    </button>
                  </div>
                </div>
                
                {/* Medya detaylarÄ± ve form */}
                <div className="flex-grow">
                  <div>
                    <div className="text-sm text-gray-600 mb-1">
                      <span className="font-medium">Tip:</span> {item.mediaSource.type === 'image' ? 'Resim' : 'Video'}
                    </div>
                    {item.mediaSource.src && (
                      <>
                        <div className="text-sm text-gray-600 mb-1 break-all">
                          <span className="font-medium">MasaÃ¼stÃ¼:</span> {item.mediaSource.src}
                        </div>
                        {item.mobilMediaSource?.src && (
                          <div className="text-sm text-gray-600 mb-1 break-all">
                            <span className="font-medium">Mobil:</span> {item.mobilMediaSource.src}
                          </div>
                        )}
                      </>
                    )}
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">ID:</span> {item.id}
                    </div>
                  </div>
                  
                  <div className="flex justify-end mt-4">
                    <AdminButton
                      onClick={() => handleRemoveMedia(item.id)}
                      colorScheme="red"
                    >
                      KaldÄ±r
                    </AdminButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Kaydet Butonu */}
      <div className="flex justify-end">
        <AdminButton
          onClick={handleSaveAll}
          disabled={isSaving}
          isLoading={isSaving}
          colorScheme="blue"
        >
          TÃ¼m DeÄŸiÅŸiklikleri Kaydet
        </AdminButton>
      </div>
    </div>
  );
};

export default HeroManager; 
