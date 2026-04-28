import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useToast } from '../../components/ui/Toast';
import AdminInput from '../../components/ui/AdminInput';
import AdminButton from '../../components/ui/AdminButton';
import FileUploader from '../../components/admin/FileUploader';
import { Event } from '../../components/sections/Events';
import { backendUrl } from '../../config';
import { fixImageUrl, getEvents } from '../../api/api';
import { useNavigate } from 'react-router-dom';

// DoÄŸru API baÄŸlantÄ±sÄ± iÃ§in yapÄ±landÄ±rma dosyasÄ±ndan URL
const API_BASE_URL = `${backendUrl}/api/v1`;
// Backend temel URL (statik dosyalar iÃ§in)
const BACKEND_BASE_URL = backendUrl;

// fetchEvents fonksiyonunda kullanÄ±lÄ±yor, bu nedenle korundu
// Backend veri tipini iÅŸlerken kullanÄ±lan arayÃ¼z
type BackendEventType = {
  id: number;
  title: string;
  artist_id?: number;
  artist_name?: string;
  artist?: { id?: number; name: string } | string;
  location: string;
  event_datetime: string;
  image_url?: string;
  ticket_url?: string;
};

// Lokasyon seÃ§enekleri
const LOCATION_OPTIONS = [
  "Live Music Venue",
  "Gaziantep Mavera AÃ§Ä±k Hava Sahnesi"
];

const EventManager: React.FC = () => {
  const { showToast, ToastContainer } = useToast();
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const navigate = useNavigate();
  
  // Sabit lokasyon
  const DEFAULT_LOCATION = "Live Music Venue";
  
  // Form durumu
  const [formData, setFormData] = useState<Omit<Event, 'id'>>({
    title: '',
    artist: '',
    location: DEFAULT_LOCATION,
    date: '',
    time: '',
    image: '',
    ticketUrl: '',
  });
  
  // GÃ¶rsel URL'sini tam yola Ã§eviren fonksiyon
  const getFullImageUrl = (imageUrl: string | undefined): string => {
    if (!imageUrl) return '';
    return fixImageUrl(imageUrl);
  };
  
  // Backend API'den etkinlikleri yÃ¼kle
  const fetchEvents = async () => {
    setIsLoading(true);
    
    try {
      console.log("Etkinlikler Ã§ekiliyor:", `${API_BASE_URL}/events`);
      const response = await getEvents();
      
      // Gelen verinin tÃ¼rÃ¼nÃ¼ kontrol et
      const data = response.data;
      console.log("API'den gelen yanÄ±t:", data);
      
      // EÄŸer veri bir HTML yanÄ±tÄ±ysa veya array deÄŸilse, boÅŸ dizi kullan
      if (typeof data === 'string' || !Array.isArray(data)) {
        console.warn("API HTML yanÄ±tÄ± dÃ¶ndÃ¼rdÃ¼ veya geÃ§ersiz veri formatÄ±. BoÅŸ dizi kullanÄ±lÄ±yor.");
        setEvents([]);
        setIsLoading(false);
        return;
      }
      
      const backendEvents = data as BackendEventType[];
      
      // Backend verilerini frontend formatÄ±na dÃ¶nÃ¼ÅŸtÃ¼r
      const transformedEvents: Event[] = backendEvents.map(event => {
        // event_datetime'i tarih ve saat olarak ayÄ±r
        const eventDate = new Date(event.event_datetime);
        
        // SanatÃ§Ä± bilgisini mevcut veri yapÄ±sÄ±na gÃ¶re iÅŸle
        let artistName = 'SanatÃ§Ä± Bilgisi Yok';
        
        // Backend sanatÃ§Ä± bilgisini farklÄ± ÅŸekillerde gÃ¶nderebilir
        if (event.artist && typeof event.artist === 'object' && 'name' in event.artist) {
          // EÄŸer artist objesi iÃ§inde name varsa
          artistName = event.artist.name;
        } else if (event.artist_name) {
          // EÄŸer artist_name doÄŸrudan varsa
          artistName = event.artist_name;
        } else if (typeof event.artist === 'string') {
          // EÄŸer artist string olarak geliyorsa
          artistName = event.artist;
        }
        
        // GÃ¶rsel URL'sini kontrol et ve tam URL'ye Ã§evir
        const imageUrl = getFullImageUrl(event.image_url);
        console.log(`Etkinlik ${event.id}: GÃ¶rsel URL = ${imageUrl}`);
        
        return {
          id: event.id,
          title: event.title,
          artist: artistName,
          location: event.location,
          date: eventDate.toLocaleDateString('tr-TR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          }),
          time: eventDate.toLocaleTimeString('tr-TR', {
            hour: '2-digit',
            minute: '2-digit'
          }),
          image: imageUrl,
          ticketUrl: event.ticket_url
        };
      });
      
      setEvents(transformedEvents);
    } catch (error) {
      console.error('Etkinlikler yÃ¼klenirken hata oluÅŸtu:', error);
      showToast('Etkinlikler yÃ¼klenemedi. LÃ¼tfen daha sonra tekrar deneyin.', 'error');
      // Hata durumunda boÅŸ dizi kullan
      setEvents([]);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Sayfa yÃ¼klendiÄŸinde etkinlikleri Ã§ek
  useEffect(() => {
    fetchEvents();
  }, []);
  
  // Formu reset
  const resetForm = () => {
    setFormData({
      title: '',
      artist: '',
      location: DEFAULT_LOCATION,
      date: '',
      time: '',
      image: '',
      ticketUrl: '',
    });
    setSelectedFile(null);
    setEditingId(null);
  };
  
  // Yeni etkinlik ekle formunu gÃ¶ster
  const handleAddNew = () => {
    resetForm();
    setShowForm(true);
  };
  
  // DÃ¼zenleme formunu gÃ¶ster
  const handleEdit = (event: Event) => {
    setFormData({
      title: event.title,
      artist: event.artist,
      location: event.location,
      date: event.date,
      time: event.time,
      image: event.image || '',
      ticketUrl: event.ticketUrl || '',
    });
    setEditingId(event.id);
    setShowForm(true);
  };
  
  // Etkinlik sil
  const handleDelete = async (id: number) => {
    if (confirm('Bu etkinliÄŸi silmek istediÄŸinizden emin misiniz?')) {
      setIsLoading(true);
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`${API_BASE_URL}/events/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        setEvents(events.filter(event => event.id !== id));
        showToast('Etkinlik baÅŸarÄ±yla silindi', 'success');
      } catch (error) {
        console.error('Etkinlik silinirken hata oluÅŸtu:', error);
        showToast('Etkinlik silinemedi', 'error');
        if (axios.isAxiosError(error) && error.response) {
          console.error('API Hata detayÄ±:', error.response.data);
        }
        fetchEvents();
      } finally {
        setIsLoading(false);
      }
    }
  };
  
  // Form input deÄŸiÅŸikliÄŸi
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };
  
  // Dosya deÄŸiÅŸikliÄŸi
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
    
    if (!formData.title || !formData.artist || !formData.date || !formData.time) {
      showToast('LÃ¼tfen tÃ¼m zorunlu alanlarÄ± doldurun', 'error');
      return;
    }
    
    setIsSaving(true);
    
    try {
      // Form verilerini backend formatÄ±na dÃ¶nÃ¼ÅŸtÃ¼r
      const event_datetime = new Date(`${formData.date} ${formData.time}`).toISOString();
      
      // Event veri yapÄ±sÄ±nÄ± hazÄ±rla
      const eventData = {
        title: formData.title,
        artist: formData.artist,
        location: formData.location,
        event_datetime: event_datetime,
        ticket_url: formData.ticketUrl
      };
      
      if (editingId) {
        // GÃ¼ncelleme iÅŸlemi
        console.log(`Etkinlik gÃ¼ncelleniyor: ID=${editingId}`);
        
        // Ä°ki aÅŸamalÄ± upload iÅŸlemini iÃ§e aktar
        const { updateEventWithImage } = await import('../../api/upload');
        
        // Ä°ki adÄ±mlÄ± gÃ¼ncelleme iÅŸlemini gerÃ§ekleÅŸtir
        const updatedEvent = await updateEventWithImage(
          editingId,
          eventData,
          selectedFile,
          !selectedFile && formData.image !== '' // Dosya seÃ§ilmediyse ve mevcut gÃ¶rsel varsa koru
        );
        
        console.log('Etkinlik gÃ¼ncelleme baÅŸarÄ±lÄ±:', updatedEvent);
        
        // Etkinlik listesini gÃ¼ncelle
        const eventDate = new Date(updatedEvent.event_datetime);
        
        setEvents(prevEvents => prevEvents.map(event => 
          event.id === editingId 
            ? {
                id: updatedEvent.id,
                title: updatedEvent.title,
                artist: updatedEvent.artist || "",
                location: updatedEvent.location,
                date: eventDate.toLocaleDateString('tr-TR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                }),
                time: eventDate.toLocaleTimeString('tr-TR', {
                  hour: '2-digit',
                  minute: '2-digit'
                }),
                image: getFullImageUrl(updatedEvent.image_url),
                ticketUrl: updatedEvent.ticket_url
              }
            : event
        ));
        
        showToast('Etkinlik baÅŸarÄ±yla gÃ¼ncellendi', 'success');
        
      } else {
        // Yeni ekleme iÅŸlemi
        console.log('Yeni etkinlik ekleniyor');
        
        // Ä°ki aÅŸamalÄ± upload iÅŸlemini iÃ§e aktar
        const { createEventWithImage } = await import('../../api/upload');
        
        // Ä°ki adÄ±mlÄ± ekleme iÅŸlemini gerÃ§ekleÅŸtir
        const newEvent = await createEventWithImage(
          eventData,
          selectedFile
        );
        
        console.log('Etkinlik ekleme baÅŸarÄ±lÄ±:', newEvent);
        
        // Etkinlik listesini gÃ¼ncelle
        const eventDate = new Date(newEvent.event_datetime);
        
        const newEventForList = {
          id: newEvent.id,
          title: newEvent.title,
          artist: newEvent.artist || "",
          location: newEvent.location,
          date: eventDate.toLocaleDateString('tr-TR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          }),
          time: eventDate.toLocaleTimeString('tr-TR', {
            hour: '2-digit',
            minute: '2-digit'
          }),
          image: getFullImageUrl(newEvent.image_url),
          ticketUrl: newEvent.ticket_url
        };
        
        setEvents(prev => [...prev, newEventForList]);
        showToast('Yeni etkinlik baÅŸarÄ±yla eklendi', 'success');
      }
      
      // Formu kapat ve sÄ±fÄ±rla
      setShowForm(false);
      resetForm();
      
      // Son olarak verileri yenile
      fetchEvents();
    } catch (error) {
      console.error('Etkinlik kaydedilirken hata oluÅŸtu:', error);
      showToast('Etkinlik kaydedilemedi', 'error');
      
      // Hata detaylarÄ±nÄ± gÃ¶ster
      if (axios.isAxiosError(error) && error.response) {
        console.error('API Hata detayÄ±:', error.response.data);
      }
    } finally {
      setIsSaving(false);
    }
  };
  
  // Ä°ptal ve formu kapat
  const handleCancel = () => {
    setShowForm(false);
    resetForm();
  };
  
  return (
    <div className="space-y-6">
      <ToastContainer />
      
      {/* Liste BaÅŸlÄ±k */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          Etkinlik YÃ¶netimi
        </h2>
        
        <AdminButton onClick={handleAddNew} disabled={isLoading || showForm}>
          Yeni Etkinlik Ekle
        </AdminButton>
      </div>
      
      {/* Form */}
      {showForm && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-6 animate-fadeIn">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            {editingId ? 'Etkinlik DÃ¼zenle' : 'Yeni Etkinlik Ekle'}
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <AdminInput
                  label="Etkinlik BaÅŸlÄ±ÄŸÄ±"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Ã–rn: Yaz Konseri"
                  required
                />
                
                <AdminInput
                  label="SanatÃ§Ä± / Topluluk"
                  name="artist"
                  value={formData.artist}
                  onChange={handleInputChange}
                  placeholder="Ã–rn: Ahmet YÄ±ldÄ±z, Ä°stanbul Filarmoni"
                  required
                />
                
                {/* Lokasyon SeÃ§ici */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Lokasyon
                  </label>
                  <select
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  required
                  >
                    {LOCATION_OPTIONS.map((option, index) => (
                      <option key={index} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div>
                <div className="grid grid-cols-2 gap-4">
                  <AdminInput
                    label="Tarih"
                    name="date"
                    type="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    required
                  />
                  
                  <AdminInput
                    label="Saat"
                    name="time"
                    type="time"
                    value={formData.time}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                
                <AdminInput
                  label="Bilet URL"
                  name="ticketUrl"
                  value={formData.ticketUrl}
                  onChange={handleInputChange}
                  placeholder="https://biletix.com/..."
                />
                
                <FileUploader
                  accept="image/*"
                  onChange={handleFileChange}
                  currentUrl={formData.image}
                  label="Etkinlik GÃ¶rseli"
                />
              </div>
            </div>
            
            <div className="flex justify-end space-x-4 mt-6">
              <AdminButton 
                onClick={handleCancel}
                type="button"
                variant="secondary"
              >
                Ä°ptal
              </AdminButton>
              
              <AdminButton
                type="submit"
                disabled={isSaving}
                isLoading={isSaving}
              >
                {editingId ? 'GÃ¼ncelle' : 'Ekle'}
              </AdminButton>
            </div>
          </form>
        </div>
      )}
      
      {/* Etkinlik Listesi */}
      <div>
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-12 text-center">
            <p className="text-gray-500 dark:text-gray-400">
              HenÃ¼z hiÃ§ etkinlik eklenmemiÅŸ.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <div key={event.id} className="bg-white dark:bg-gray-800 rounded-xl shadow hover:shadow-lg transition-shadow duration-300 overflow-hidden relative group">
                {/* Etkinlik gÃ¶rseli */}
                <div className="h-40 overflow-hidden">
                  {event.image ? (
                    <img 
                      src={event.image} 
                      alt={event.title} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      onError={(e) => {
                        console.error(`GÃ¶rsel yÃ¼klenemedi: ${event.image}`);
                        // Fallback yÃ¶ntemi: gÃ¶rsel yerine baÅŸlÄ±k harfi gÃ¶ster
                        const target = e.currentTarget;
                        target.style.display = 'none';
                        
                        // Bazen e.currentTarget.parentElement null olabilir, kontrol edelim
                        const parentElement = target.parentElement;
                        if (parentElement) {
                          const fallbackElement = document.createElement('div');
                          fallbackElement.className = 'w-full h-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center';
                          
                          const textElement = document.createElement('span');
                          textElement.className = 'text-4xl text-gray-400';
                          textElement.textContent = event.title.charAt(0).toUpperCase();
                          
                          fallbackElement.appendChild(textElement);
                          parentElement.appendChild(fallbackElement);
                        }
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                      <span className="text-4xl text-gray-400">
                        {event.title.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  
                  {/* Detay sayfasÄ± badge'i */}
                  {event.has_details_page && (
                    <div className="absolute top-2 right-2 bg-green-500 text-white text-xs py-1 px-2 rounded shadow">
                      DetaylÄ±
                    </div>
                  )}
                </div>
                
                {/* Etkinlik bilgileri */}
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {event.title}
                  </h3>
                  
                  <div className="space-y-1 mb-4">
                    <p className="text-blue-600 dark:text-blue-400">{event.artist}</p>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">{event.location}</p>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">{event.date}, {event.time}</p>
                  </div>
                  
                  {/* Ä°ÅŸlem butonlarÄ± */}
                  <div className="flex flex-wrap gap-2 mt-4">
                    <AdminButton
                      onClick={() => handleEdit(event)}
                      variant="secondary"
                      size="sm"
                    >
                      DÃ¼zenle
                    </AdminButton>
                    
                    <AdminButton
                      onClick={() => {
                        // AynÄ± anda birden fazla detay ekleme isteÄŸi gÃ¶ndermesini engelle
                        if (!isLoading) {
                          navigate(`/admin/events/${event.id}/details`);
                        } else {
                          showToast("LÃ¼tfen bekleyin, iÅŸlem devam ediyor", "info");
                        }
                      }}
                      variant="primary"
                      size="sm"
                      disabled={isLoading}
                    >
                      {event.has_details_page ? 'DetaylarÄ± DÃ¼zenle' : 'Detay Ekle'}
                    </AdminButton>
                    
                    <AdminButton
                      onClick={() => handleDelete(event.id)}
                      variant="danger"
                      size="sm"
                    >
                      Sil
                    </AdminButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventManager; 
