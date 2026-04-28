import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Button from '../components/ui/Button';
import { motion } from 'framer-motion';
import { getEventById, fixImageUrl } from '../api/api';
import { Modal } from '../components/ui';

interface EventDetailProps {}

// Bilet tipi
interface Ticket {
  id: number;
  name: string;
  price: number;
  type: 'yemekli' | 'yemeksiz';
}

// Program Ã¶ÄŸesi
interface ScheduleItem {
  time: string;
  description: string;
}

// Backend'den gelen event detaylarÄ±
interface EventDetail {
  id: number;
  title: string;
  artist: string;
  location: string;
  event_datetime: string;
  image_url?: string;
  ticket_url?: string;
  has_details_page: boolean;
  content_data?: {
    tickets?: Ticket[];
    schedule?: ScheduleItem[];
    rules?: string;
    menu_image?: string;
  };
  created_at: string;
  updated_at: string;
}

const EventDetail: React.FC<EventDetailProps> = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  
  // Event verileri
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Bilet seÃ§imi
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  
  // Modal durumu
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Default bilet URL'i - ticket_url yoksa bunu kullan
  const defaultTicketUrl = 'https://www.biletix.com/mekan/YJ/TURKIYE/tr';
  
  // Event detaylarÄ±nÄ± Ã§ek
  useEffect(() => {
    const fetchEventDetails = async () => {
      if (!eventId) return;
      
      try {
        setLoading(true);
        setError(null);
        
        const response = await getEventById(parseInt(eventId, 10));
        const eventData = response.data;
        
        // Detay sayfasÄ± olmayan event'lar iÃ§in ana sayfaya yÃ¶nlendir
        if (!eventData || !eventData.has_details_page) {
          navigate('/events');
          return;
        }
        
        setEvent(eventData);
      } catch (err) {
        console.error('Event detaylarÄ± yÃ¼klenirken hata:', err);
        setError('Event bilgileri yÃ¼klenemedi.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchEventDetails();
  }, [eventId, navigate]);
  
  // Tarih ve saat ayÄ±rma
  const formatDateTime = (datetimeStr: string) => {
    const date = new Date(datetimeStr);
    
    return {
      date: date.toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }),
      time: date.toLocaleTimeString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit'
      })
    };
  };
  
  // Bilet seÃ§imi
  const handleTicketSelect = (ticket: Ticket) => {
    setSelectedTicket(ticket);
  };
  
  // Bilet satÄ±n alma
  const handleBuyTicket = () => {
    setIsModalOpen(true);
  };
  
  // DÄ±ÅŸ siteye yÃ¶nlendirme
  const handleConfirmBuy = () => {
    // EÄŸer event.ticket_url varsa onu kullan, yoksa defaultTicketUrl'i kullan
    const ticketUrl = event?.ticket_url || defaultTicketUrl;
    window.open(ticketUrl, '_blank');
    setIsModalOpen(false);
  };
  
  // Fiyat formatlama
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(price);
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#001F3F] to-[#001428] flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-[#FFD700]"></div>
      </div>
    );
  }
  
  if (error || !event) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#001F3F] to-[#001428] flex flex-col items-center justify-center p-4">
        <h1 className="text-3xl text-white mb-4">Hata!</h1>
        <p className="text-white/80 mb-8">{error || 'Etkinlik bulunamadÄ±.'}</p>
        <Link to="/events">
          <Button variant="baroque" size="lg">
            TÃ¼m Etkinliklere DÃ¶n
          </Button>
        </Link>
      </div>
    );
  }
  
  // Tarih ve saat bilgisi
  const { date, time } = formatDateTime(event.event_datetime);
  
  // GÃ¶rsel URL'si
  const imageUrl = event.image_url ? fixImageUrl(event.image_url) : '';
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001F3F] to-[#001428]">
      <Navbar />
      
      <main className="container mx-auto pt-24 pb-20 px-4">
        {/* BaÅŸlÄ±k AlanÄ± */}
        <motion.div 
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link 
            to="/events" 
            className="inline-flex items-center text-[#FFD700]/80 hover:text-[#FFD700] mb-4"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            TÃ¼m Etkinliklere DÃ¶n
          </Link>
          
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-[#A97142] to-[#FFD700] bg-clip-text text-transparent">
            {event.title}
          </h1>
        </motion.div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sol Kolon: GÃ¶rsel ve Detaylar */}
          <motion.div 
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {/* Event GÃ¶rseli */}
            <div className="rounded-2xl overflow-hidden shadow-xl mb-8 bg-[#001F3F] border border-[#FFD700]/20">
              {imageUrl ? (
                <img 
                  src={imageUrl} 
                  alt={event.title} 
                  className="w-full h-[400px] md:h-[500px] object-cover"
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?ixlib=rb-1.2.1&auto=format&fit=crop&w=1500&q=80';
                  }}
                />
              ) : (
                <div className="w-full h-[400px] md:h-[500px] bg-[#001F3F] flex items-center justify-center">
                  <span className="text-6xl text-[#FFD700]/40 font-serif">{event.title.charAt(0)}</span>
                </div>
              )}
            </div>
            
            {/* Event DetaylarÄ± */}
            <div className="bg-[#00264D] backdrop-blur-sm rounded-2xl p-6 mb-8 border border-white/5 shadow-lg">
              <h2 className="text-2xl font-bold text-white mb-4 border-b border-[#FFD700]/20 pb-2">
                Etkinlik DetaylarÄ±
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div>
                    <p className="text-[#FFD700]/70 text-sm">SanatÃ§Ä±</p>
                    <p className="text-white text-lg">{event.artist}</p>
                  </div>
                  
                  <div>
                    <p className="text-[#FFD700]/70 text-sm">Tarih</p>
                    <p className="text-white text-lg">{date}</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <p className="text-[#FFD700]/70 text-sm">Konum</p>
                    <p className="text-white text-lg">{event.location}</p>
                  </div>
                  
                  <div>
                    <p className="text-[#FFD700]/70 text-sm">Saat</p>
                    <p className="text-white text-lg">{time}</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Program AkÄ±ÅŸÄ± */}
            {event.content_data?.schedule && event.content_data.schedule.length > 0 && (
              <div className="bg-[#00264D] backdrop-blur-sm rounded-2xl p-6 mb-8 border border-white/5 shadow-lg">
                <h2 className="text-2xl font-bold text-white mb-4 border-b border-[#FFD700]/20 pb-2">
                  Program AkÄ±ÅŸÄ±
                </h2>
                
                <div className="space-y-4">
                  {event.content_data.schedule.map((item, index) => (
                    <div key={index} className="flex">
                      <div className="w-24 flex-shrink-0">
                        <span className="text-[#FFD700] font-mono">{item.time}</span>
                      </div>
                      <div className="flex-1">
                        <p className="text-white">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Etkinlik KurallarÄ± */}
            {event.content_data?.rules && (
              <div className="bg-[#00264D] backdrop-blur-sm rounded-2xl p-6 mb-8 border border-white/5 shadow-lg">
                <h2 className="text-2xl font-bold text-white mb-4 border-b border-[#FFD700]/20 pb-2">
                  Etkinlik KurallarÄ±
                </h2>
                
                <div className="text-white/80 whitespace-pre-wrap">
                  {event.content_data.rules}
                </div>
              </div>
            )}
          </motion.div>
          
          {/* SaÄŸ Kolon: Bilet ve MenÃ¼ */}
          <motion.div 
            className="lg:col-span-1"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            {/* Bilet SeÃ§imi */}
            <div className="bg-[#00264D] backdrop-blur-sm rounded-2xl p-6 mb-8 border border-white/5 shadow-lg sticky top-24">
              <h2 className="text-2xl font-bold text-white mb-4 border-b border-[#FFD700]/20 pb-2">
                Bilet SeÃ§imi
              </h2>
              
              {event.content_data?.tickets && event.content_data.tickets.length > 0 ? (
                <div className="space-y-4 mb-8">
                  {event.content_data.tickets.map((ticket) => (
                    <div 
                      key={ticket.id}
                      className={`p-4 rounded-xl border cursor-pointer transition-all 
                        ${selectedTicket?.id === ticket.id 
                          ? 'border-[#FFD700] bg-[#FFD700]/10 shadow-[0_0_10px_rgba(255,215,0,0.2)]' 
                          : 'border-white/10 bg-[#001F3F]/50 hover:bg-[#001F3F]/80'}`}
                      onClick={() => handleTicketSelect(ticket)}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="text-white font-medium">{ticket.name}</h3>
                          <p className="text-[#FFD700]/70 text-sm">
                            {ticket.type === 'yemekli' ? 'Yemekli' : 'Yemeksiz'}
                          </p>
                        </div>
                        <p className="text-white font-bold">
                          {formatPrice(ticket.price)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-white/70 mb-8">Bu etkinlik iÃ§in henÃ¼z bilet bilgisi eklenmemiÅŸ.</p>
              )}
              
              <Button 
                variant="baroque"
                size="lg"
                className="w-full py-3"
                onClick={handleBuyTicket}
              >
                Bilet SatÄ±n Al
              </Button>
            </div>
            
            {/* Gala MenÃ¼sÃ¼ - Sadece "yemekli" bilet seÃ§ildiÄŸinde gÃ¶ster */}
            {selectedTicket?.type === 'yemekli' && (
              <div className="bg-[#00264D] backdrop-blur-sm rounded-2xl p-6 mb-8 border border-white/5 shadow-lg">
                <h2 className="text-2xl font-bold text-white mb-4 border-b border-[#FFD700]/20 pb-2">
                  Gala MenÃ¼sÃ¼
                </h2>
                
                <div className="rounded-xl overflow-hidden border border-[#FFD700]/30">
                  <img 
                    src={event.content_data?.menu_image ? fixImageUrl(event.content_data.menu_image) : '/images/menu.jpg'} 
                    alt="Gala MenÃ¼sÃ¼" 
                    className="w-full object-cover"
                    onError={(e) => {
                      console.error("MenÃ¼ gÃ¶rseli yÃ¼klenemedi");
                      e.currentTarget.src = '/images/menu.jpg';
                    }}
                  />
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </main>
      
      <Footer 
        contactInfo={{
          address: "Yenibosna Merkez, Ali Duran Sk. No:6, 34100 BahÃ§elievler/Ä°stanbul",
          email: "info@venue.example",
          phone: "0532 206 42 75",
          secondPhone: "0532 206 63 75",
          workHours: "7/24"
        }}
        socialLinks={{
          instagram: 'https://www.instagram.com/venue.example/'
        }}
      />
      
      {/* Bilet satÄ±n alma modalÄ± */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="DÄ±ÅŸ BaÄŸlantÄ± UyarÄ±sÄ±"
        message={`${event.title} etkinliÄŸi iÃ§in ${event.ticket_url ? 'bilet satÄ±ÅŸ sayfasÄ±na' : 'Biletix.com adresine'} yÃ¶nlendirileceksiniz.`}
        cancelText="Ä°ptal"
        confirmText="Devam Et"
        onConfirm={handleConfirmBuy}
      />
    </div>
  );
};

export default EventDetail; 
