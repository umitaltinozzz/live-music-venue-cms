import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useToast } from '../../components/ui/Toast';
import AdminInput from '../../components/ui/AdminInput';
import AdminButton from '../../components/ui/AdminButton';
import FileUploader from '../../components/admin/FileUploader';
import config from '../../config';
import { fixImageUrl } from '../../api/api';

// Admin paneli iÃ§in basitleÅŸtirilmiÅŸ Artist tÃ¼rÃ¼
interface Artist {
  id: number;
  name: string;
  image: string;
}

// Backend'den gelecek sanatÃ§Ä± verisi
interface BackendArtist {
  id: number;
  name: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

// GÃ¶rsel URL'sini tam yola Ã§eviren fonksiyon
const getFullImageUrl = (imageUrl: string | undefined): string => {
  if (!imageUrl) return '';
  return fixImageUrl(imageUrl);
};

const ArtistManager: React.FC = () => {
  const { showToast, ToastContainer } = useToast();
  const [artists, setArtists] = useState<Artist[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form durumu
  const [formData, setFormData] = useState<Omit<Artist, 'id'>>({
    name: '',
    image: '',
  });
  
  // Backend'den sanatÃ§Ä± listesini Ã§ek
  useEffect(() => {
    fetchArtists();
  }, []);
  
  // SanatÃ§Ä±larÄ± backend'den Ã§ek
  const fetchArtists = async () => {
    setIsLoading(true);
    
    try {
      console.log("SanatÃ§Ä±lar Ã§ekiliyor:", `${config.apiUrl}/artists`);
      const response = await axios.get(`${config.apiUrl}/artists`);
      console.log("API'den gelen yanÄ±t:", response.data);
      
      // Backend verisi varsa ve boÅŸ deÄŸilse
      if (response.data && Array.isArray(response.data) && response.data.length > 0) {
        const backendArtists: BackendArtist[] = response.data;
        
        // Backend verilerini frontend formatÄ±na dÃ¶nÃ¼ÅŸtÃ¼r
        const transformedArtists: Artist[] = backendArtists.map(artist => ({
          id: artist.id,
          name: artist.name,
          image: getFullImageUrl(artist.image_url),
        }));
        
        setArtists(transformedArtists);
      } else {
        // API yanÄ±t verdi ama veri yok
        console.log("API'den veri gelmedi");
        showToast('SanatÃ§Ä± verisi bulunamadÄ±. LÃ¼tfen yeni sanatÃ§Ä± ekleyin.', 'info');
        setArtists([]);
      }
    } catch (error) {
      console.error("SanatÃ§Ä± verileri yÃ¼klenirken hata oluÅŸtu:", error);
      showToast('API baÄŸlantÄ±sÄ± kurulamadÄ±. LÃ¼tfen sunucu baÄŸlantÄ±sÄ±nÄ± kontrol edin.', 'error');
      setArtists([]);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Formu reset
  const resetForm = () => {
    setFormData({
      name: '',
      image: '',
    });
    setSelectedFile(null);
    setEditingId(null);
  };
  
  // Yeni sanatÃ§Ä± ekle formunu gÃ¶ster
  const handleAddNew = () => {
    resetForm();
    setShowForm(true);
  };
  
  // DÃ¼zenleme formunu gÃ¶ster (gÃ¼ncellenmiÅŸ)
  const handleEdit = (artist: Artist) => {
    setFormData({
      name: artist.name,
      image: artist.image || '',
    });
    setEditingId(String(artist.id));
    setShowForm(true);
  };
  
  // SanatÃ§Ä± sil (fonksiyon aynÄ± kalabilir, sadece backend'den gelen yanÄ±ta gÃ¶re hareket eder)
  const handleDelete = async (id: number) => {
    if (confirm('Bu sanatÃ§Ä±yÄ± silmek istediÄŸinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`${config.apiUrl}/artists/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        setArtists(artists.filter(artist => artist.id !== id));
        showToast('SanatÃ§Ä± baÅŸarÄ±yla silindi', 'success');
      } catch (error) {
        console.error('SanatÃ§Ä± silinirken hata oluÅŸtu:', error);
        showToast('SanatÃ§Ä± silinemedi', 'error');
        if (axios.isAxiosError(error) && error.response) {
          console.error('API Hata detayÄ±:', error.response.data);
        }
      } finally {
        setIsLoading(false);
      }
    }
  };
  
  // Form input deÄŸiÅŸikliÄŸi (gÃ¼ncellenmiÅŸ)
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };
  
  // Dosya deÄŸiÅŸikliÄŸi (gÃ¼ncellenmiÅŸ)
  const handleFileChange = (file: File | null, previewUrl: string | null) => {
    setSelectedFile(file);
    setFormData(prev => ({
      ...prev,
      image: previewUrl || '',
    }));
  };
  
  // Formu gÃ¶nder
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name) {
      showToast('LÃ¼tfen sanatÃ§Ä± adÄ±nÄ± girin', 'error');
      return;
    }
    
    setIsSaving(true);
    
    try {
      if (editingId) {
        // GÃ¼ncelleme iÅŸlemi - upload.ts iÃ§indeki fonksiyonu kullan
        console.log(`SanatÃ§Ä± gÃ¼ncelleniyor: ${formData.name} (ID: ${editingId})`);
        
        // Ä°ki aÅŸamalÄ± upload iÅŸlemini iÃ§e aktar
        const { updateArtistWithImage } = await import('../../api/upload');
        
        // SanatÃ§Ä± ID'sini integer'a Ã§evir
        const artistId = parseInt(editingId);
        
        // GÃ¼ncelleme iÅŸlemini gerÃ§ekleÅŸtir
        const updatedArtist = await updateArtistWithImage(
          artistId,
          formData.name, 
          selectedFile,
          !selectedFile && formData.image !== '' // Dosya seÃ§ilmediyse ve mevcut gÃ¶rsel varsa koru
        );
        
        console.log('GÃ¼ncelleme baÅŸarÄ±lÄ±:', updatedArtist);
        
        // Frontend listesini gÃ¼ncelle
        setArtists(prev => prev.map(artist => 
          artist.id === artistId 
            ? { 
                id: updatedArtist.id,
                name: updatedArtist.name,
                image: getFullImageUrl(updatedArtist.image_url)
              }
            : artist
        ));
        
        showToast('SanatÃ§Ä± bilgileri gÃ¼ncellendi', 'success');
      } else {
        // Yeni ekleme iÅŸlemi - upload.ts iÃ§indeki fonksiyonu kullan
        console.log(`Yeni sanatÃ§Ä± ekleniyor: ${formData.name}`);
        
        // Ä°ki aÅŸamalÄ± upload iÅŸlemini iÃ§e aktar
        const { createArtistWithImage } = await import('../../api/upload');
        
        // SanatÃ§Ä±yÄ± oluÅŸtur
        const newArtist = await createArtistWithImage(formData.name, selectedFile);
        
        console.log('Ekleme baÅŸarÄ±lÄ±:', newArtist);
        
        // Frontend listesine yeni sanatÃ§Ä±yÄ± ekle
        setArtists(prev => [...prev, {
          id: newArtist.id,
          name: newArtist.name,
          image: getFullImageUrl(newArtist.image_url)
        }]);
        
        showToast('Yeni sanatÃ§Ä± eklendi', 'success');
      }
      
      // Formu kapat
      setShowForm(false);
      resetForm();
      
      // Son olarak verileri yenile
      fetchArtists();
    } catch (error) {
      console.error('SanatÃ§Ä± kaydedilirken hata oluÅŸtu:', error);
      showToast('SanatÃ§Ä± kaydedilemedi', 'error');
      
      // Hata detaylarÄ±nÄ± gÃ¶ster
      if (axios.isAxiosError(error) && error.response) {
        console.error('API Hata detayÄ±:', error.response.data);
      }
    } finally {
      setIsSaving(false);
    }
  };
  
  // Form iptal
  const handleCancel = () => {
    setShowForm(false);
    resetForm();
  };
  
  // Render - Liste GÃ¶rÃ¼nÃ¼mÃ¼
  const renderArtistList = () => {
    if (isLoading) {
      return <p className="text-center text-gray-500 my-8">YÃ¼kleniyor...</p>;
    }
    
    if (artists.length === 0) {
      return (
        <div className="text-center my-8">
          <p className="text-gray-500 mb-4">HenÃ¼z hiÃ§ sanatÃ§Ä± eklenmemiÅŸ.</p>
          <AdminButton 
            onClick={handleAddNew}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Yeni SanatÃ§Ä± Ekle
          </AdminButton>
        </div>
      );
    }
    
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {artists.map(artist => (
          <div 
            key={artist.id}
            className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200"
          >
            <div className="relative h-48">
              {artist.image ? (
                <img 
                  src={artist.image}
                  alt={artist.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = '/placeholder.jpg';
                  }}
                />
              ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                  <span className="text-6xl text-gray-400">
                    {artist.name.charAt(0)}
                  </span>
                </div>
              )}
            </div>
            
            <div className="p-4">
              <h3 className="text-lg font-semibold mb-2">{artist.name}</h3>
              
              <div className="flex justify-between mt-4">
                <AdminButton
                  onClick={() => handleEdit(artist)}
                  className="bg-blue-600 hover:bg-blue-700 flex-1 mr-2"
                >
                  DÃ¼zenle
                </AdminButton>
                
                <AdminButton
                  onClick={() => handleDelete(artist.id)}
                  className="bg-red-600 hover:bg-red-700 flex-1 ml-2"
                >
                  Sil
                </AdminButton>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };
  
  return (
    <div className="container mx-auto px-4 py-8">
      <ToastContainer />
      
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          SanatÃ§Ä± YÃ¶netimi
        </h1>
        
        {!showForm && (
          <AdminButton 
            onClick={handleAddNew}
            className="bg-green-600 hover:bg-green-700"
          >
            Yeni SanatÃ§Ä± Ekle
          </AdminButton>
        )}
      </div>
      
      {/* Form */}
      {showForm && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            {editingId ? 'SanatÃ§Ä± DÃ¼zenle' : 'Yeni SanatÃ§Ä± Ekle'}
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <AdminInput
                  label="SanatÃ§Ä± AdÄ±"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Ã–rn: Ahmet YÄ±ldÄ±z"
                  required
                />
              </div>
              
              <div>
                <FileUploader
                  accept="image/*"
                  onChange={handleFileChange}
                  currentUrl={formData.image}
                  label="SanatÃ§Ä± FotoÄŸrafÄ±"
                />
              </div>
            </div>
            
            <div className="flex justify-end space-x-4 mt-6">
              <AdminButton 
                type="button" 
                variant="outline" 
                onClick={handleCancel}
                disabled={isSaving}
              >
                Ä°ptal
              </AdminButton>
              
              <AdminButton 
                type="submit" 
                isLoading={isSaving}
                disabled={!formData.name}
              >
                {editingId ? 'GÃ¼ncelle' : 'Ekle'}
              </AdminButton>
            </div>
          </form>
        </div>
      )}
      
      {/* SanatÃ§Ä± Listesi (gÃ¼ncellenmiÅŸ) */}
      {renderArtistList()}
    </div>
  );
};

export default ArtistManager; 
