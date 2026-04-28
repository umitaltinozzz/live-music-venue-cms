import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useToast } from '../../components/ui/Toast';
import AdminInput from '../../components/ui/AdminInput';
import AdminButton from '../../components/ui/AdminButton';
import FileUploader from '../../components/admin/FileUploader';
import { backendUrl } from '../../config';
import { getEventById, fixImageUrl } from '../../api/api';

// DoÄŸru API baÄŸlantÄ±sÄ± iÃ§in yapÄ±landÄ±rma dosyasÄ±ndan URL
const API_BASE_URL = `${backendUrl}/api/v1`;

// Bilet tipi options
const TICKET_TYPES = [
  { value: 'yemekli', label: 'Yemekli' },
  { value: 'yemeksiz', label: 'Yemeksiz' }
];

interface EventDetailFormProps {}

interface TicketFormData {
  id: number;
  name: string;
  price: number;
  type: string;
}

interface ScheduleItemFormData {
  time: string;
  description: string;
}

const EventDetailForm: React.FC<EventDetailFormProps> = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { showToast, ToastContainer } = useToast();
  
  // Event bilgisi
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [initialDataLoaded, setInitialDataLoaded] = useState(false);
  
  // Form detaylarÄ±
  const [tickets, setTickets] = useState<TicketFormData[]>([
    { id: 1, name: '', price: 0, type: 'yemeksiz' }
  ]);
  
  const [schedule, setSchedule] = useState<ScheduleItemFormData[]>([
    { time: '', description: '' }
  ]);
  
  const [rules, setRules] = useState<string>('');
  
  // fetchEventData'yÄ± useCallback ile sarmalayalÄ±m
  const fetchEventData = useCallback(async (id: string, isMounted: boolean) => {
    if (!id) return;
    
    try {
      setLoading(true);
      const response = await getEventById(parseInt(id, 10));
      
      // Component unmount olduysa state'i gÃ¼ncelleme
      if (!isMounted) return;
      
      setEvent(response.data);
      
      // EÄŸer eventÄ±n content_data'sÄ± varsa formu doldur
      if (response.data.content_data) {
        if (response.data.content_data.tickets && response.data.content_data.tickets.length > 0) {
          setTickets(response.data.content_data.tickets);
        }
        
        if (response.data.content_data.schedule && response.data.content_data.schedule.length > 0) {
          setSchedule(response.data.content_data.schedule);
        }
        
        if (response.data.content_data.rules) {
          setRules(response.data.content_data.rules);
        }
      }
      
      setInitialDataLoaded(true);
    } catch (error) {
      console.error("Event bilgileri alÄ±nÄ±rken hata:", error);
      if (isMounted) {
        showToast("Event bilgileri alÄ±namadÄ±", "error");
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  }, [showToast]);
  
  // Event verilerini getir - sadece bir kez
  useEffect(() => {
    // Veri zaten yÃ¼klendiyse tekrar yÃ¼klemeyi engelle
    if (initialDataLoaded || !eventId) return;
    
    let isMounted = true;
    
    fetchEventData(eventId, isMounted);
    
    // Cleanup function
    return () => {
      isMounted = false;
    };
  }, [initialDataLoaded, eventId, fetchEventData]);
  
  // Bilet ekleme
  const handleAddTicket = () => {
    setTickets([
      ...tickets,
      { id: tickets.length + 1, name: '', price: 0, type: 'yemeksiz' }
    ]);
  };
  
  // Bilet silme
  const handleRemoveTicket = (index: number) => {
    setTickets(tickets.filter((_, i) => i !== index));
  };
  
  // Bilet gÃ¼ncelleme
  const handleTicketChange = (index: number, field: keyof TicketFormData, value: any) => {
    const updatedTickets = [...tickets];
    updatedTickets[index] = {
      ...updatedTickets[index],
      [field]: field === 'price' ? parseFloat(value) : value
    };
    setTickets(updatedTickets);
  };
  
  // Program ekleme
  const handleAddScheduleItem = () => {
    setSchedule([
      ...schedule,
      { time: '', description: '' }
    ]);
  };
  
  // Program silme
  const handleRemoveScheduleItem = (index: number) => {
    setSchedule(schedule.filter((_, i) => i !== index));
  };
  
  // Program gÃ¼ncelleme
  const handleScheduleChange = (index: number, field: keyof ScheduleItemFormData, value: string) => {
    const updatedSchedule = [...schedule];
    updatedSchedule[index] = {
      ...updatedSchedule[index],
      [field]: value
    };
    setSchedule(updatedSchedule);
  };
  
  // Kurallar gÃ¼ncelleme
  const handleRulesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setRules(e.target.value);
  };
  
  // Form gÃ¶nderimi
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // EÄŸer kaydetme iÅŸlemi devam ediyorsa iÅŸlemi engelle
    if (saving) {
      showToast("LÃ¼tfen bekleyin, kaydetme iÅŸlemi devam ediyor", "info");
      return;
    }
    
    // Form validasyonu
    const isTicketsValid = tickets.every(ticket => ticket.name && ticket.price > 0);
    const isScheduleValid = schedule.every(item => item.time && item.description);
    
    if (!isTicketsValid) {
      showToast("LÃ¼tfen tÃ¼m bilet alanlarÄ±nÄ± doldurun", "error");
      return;
    }
    
    if (!isScheduleValid) {
      showToast("LÃ¼tfen tÃ¼m program alanlarÄ±nÄ± doldurun", "error");
      return;
    }
    
    // Content data oluÅŸtur
    const contentData = {
      tickets,
      schedule,
      rules: rules.trim() ? rules : undefined
    };
    
    try {
      setSaving(true);
      
      // API endpoint - olay detaylarÄ±nÄ± gÃ¼ncelle
      const response = await axios.put(`${API_BASE_URL}/events/${eventId}/add-details`, contentData);
      
      if (response.status === 200) {
        showToast("Etkinlik detaylarÄ± baÅŸarÄ±yla kaydedildi", "success");
        setTimeout(() => {
          navigate('/admin/events');
        }, 1500);
      }
    } catch (error) {
      console.error("Detay kaydedilirken hata:", error);
      showToast("Detaylar kaydedilemedi", "error");
    } finally {
      setSaving(false);
    }
  };
  
  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  
  if (!event) {
    return (
      <div className="p-8 bg-white dark:bg-gray-800 rounded-xl shadow-md">
        <h2 className="text-xl font-bold text-red-600">Etkinlik bulunamadÄ±</h2>
        <AdminButton 
          onClick={() => navigate('/admin/events')}
          className="mt-4"
        >
          Etkinliklere DÃ¶n
        </AdminButton>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <ToastContainer />
      
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          "{event.title}" EtkinliÄŸi Ä°Ã§in Detay SayfasÄ± DÃ¼zenle
        </h2>
        
        <AdminButton
          variant="secondary"
          onClick={() => navigate('/admin/events')}
        >
          Geri DÃ¶n
        </AdminButton>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-8 bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
        {/* Biletler BÃ¶lÃ¼mÃ¼ */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white border-b pb-2">
            Biletler
          </h3>
          
          <div className="space-y-4">
            {tickets.map((ticket, index) => (
              <div key={index} className="p-4 border rounded-lg bg-gray-50 dark:bg-gray-700 relative">
                {tickets.length > 1 && (
                  <button 
                    type="button"
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                    onClick={() => handleRemoveTicket(index)}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <AdminInput
                    label="Bilet AdÄ±"
                    value={ticket.name}
                    onChange={(e) => handleTicketChange(index, 'name', e.target.value)}
                    placeholder="VIP, Normal, Ã–ÄŸrenci..."
                    required
                  />
                  
                  <AdminInput
                    label="Fiyat (TL)"
                    type="number"
                    value={ticket.price.toString()}
                    onChange={(e) => handleTicketChange(index, 'price', e.target.value)}
                    placeholder="150"
                    min="0"
                    step="0.01"
                    required
                  />
                  
                  <div className="flex flex-col space-y-1">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Bilet Tipi
                    </label>
                    <select
                      value={ticket.type}
                      onChange={(e) => handleTicketChange(index, 'type', e.target.value)}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white text-sm"
                      required
                    >
                      {TICKET_TYPES.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ))}
            
            <div className="flex justify-center">
              <button
                type="button"
                className="flex items-center justify-center text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
                onClick={handleAddTicket}
              >
                <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Bilet Ekle
              </button>
            </div>
          </div>
        </div>
        
        {/* Program AkÄ±ÅŸÄ± */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white border-b pb-2">
            Program AkÄ±ÅŸÄ±
          </h3>
          
          <div className="space-y-4">
            {schedule.map((item, index) => (
              <div key={index} className="p-4 border rounded-lg bg-gray-50 dark:bg-gray-700 relative">
                {schedule.length > 1 && (
                  <button 
                    type="button"
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                    onClick={() => handleRemoveScheduleItem(index)}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-1">
                    <AdminInput
                      label="Saat"
                      type="time"
                      value={item.time}
                      onChange={(e) => handleScheduleChange(index, 'time', e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <AdminInput
                      label="AÃ§Ä±klama"
                      value={item.description}
                      onChange={(e) => handleScheduleChange(index, 'description', e.target.value)}
                      placeholder="KapÄ± AÃ§Ä±lÄ±ÅŸÄ±, Ana SanatÃ§Ä±, Ara, vb."
                      required
                    />
                  </div>
                </div>
              </div>
            ))}
            
            <div className="flex justify-center">
              <button
                type="button"
                className="flex items-center justify-center text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
                onClick={handleAddScheduleItem}
              >
                <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Program Ã–ÄŸesi Ekle
              </button>
            </div>
          </div>
        </div>
        
        {/* Etkinlik KurallarÄ± */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white border-b pb-2">
            Etkinlik KurallarÄ±
          </h3>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Kurallar ve Bilgiler
            </label>
            <textarea
              value={rules}
              onChange={handleRulesChange}
              rows={6}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
              placeholder="Etkinlik kurallarÄ±nÄ± buraya yazÄ±n. Her kural ayrÄ± paragraf olmalÄ±."
            ></textarea>
          </div>
        </div>
        
        {/* Form DÃ¼ÄŸmeleri */}
        <div className="flex justify-end space-x-4 mt-8">
          <AdminButton
            variant="secondary"
            type="button"
            onClick={() => navigate('/admin/events')}
            disabled={saving}
          >
            Ä°ptal
          </AdminButton>
          
          <AdminButton
            type="submit"
            isLoading={saving}
            disabled={saving}
          >
            {saving ? 'Kaydediliyor...' : 'DetaylarÄ± Kaydet'}
          </AdminButton>
        </div>
      </form>
    </div>
  );
};

export default EventDetailForm; 
