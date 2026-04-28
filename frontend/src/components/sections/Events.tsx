import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../ui/Button';
import { Modal } from '../ui';
import { getEvents, fixImageUrl } from '../../api/api';

// GÃ¶rsel URL'sini tam yola Ã§eviren fonksiyon
const getFullImageUrl = (imageUrl: string | undefined): string => {
  if (!imageUrl) return '';
  return fixImageUrl(imageUrl);
};

export interface Event {
  id: number;
  title: string;
  artist: string;
  location: string;
  date: string;
  time: string;
  image?: string;
  ticketUrl?: string;
  has_details_page?: boolean; // Admin panel Ã¼zerinden detay eklenip eklenmediÄŸini gÃ¶sterir
}

// Backend'den gelen etkinlik verisi
interface BackendEvent {
  id: number;
  title: string;
  artist: string; // ArtÄ±k string olarak bekliyoruz
  location: string;
  event_datetime: string;
  image_url?: string;
  ticket_url?: string;
  has_details_page?: boolean;
  content_data?: any;
  // artist nesnesini kaldÄ±rdÄ±k Ã§Ã¼nkÃ¼ artÄ±k string olarak alÄ±yoruz
}

interface EventsProps {
  title?: string;
  subtitle?: string;
  events?: Event[];
  showAllButton?: boolean;
}

// Ã–rnek etkinlik verileri - Backend baÄŸlantÄ±sÄ± baÅŸarÄ±sÄ±z olursa kullanÄ±lacak
// dummyEvents dizisini tamamen siliyoruz

const Events: React.FC<EventsProps> = ({
  title = 'YaklaÅŸan Etkinlikler',
  subtitle = 'Biletler sÄ±nÄ±rlÄ±, yerinizi ÅŸimdiden ayÄ±rtÄ±n',
  events: propEvents,
  showAllButton = false,
}) => {
  // Bilet satÄ±ÅŸ URL'i - EÄŸer event'in kendi ticketUrl'i yoksa bu kullanÄ±lÄ±r
  const defaultTicketUrl = 'https://www.biletix.com/mekan/YJ/TURKIYE/tr';
  // React Router navigate hook'u
  const navigate = useNavigate();
  
  // Events state'i
  const [events, setEvents] = useState<Event[]>(propEvents || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Modal durumu
  const [isModalOpen, setIsModalOpen] = useState(false);
  // Aktif etkinlik
  const [activeEvent, setActiveEvent] = useState<Event | null>(null);
  
  // Backend API'den etkinlikleri yÃ¼kle
  useEffect(() => {
    if (propEvents) {
      // Prop olarak events geldiyse, proplarÄ± kullan
      setEvents(propEvents);
      return;
    }

    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Ã–nceki doÄŸrudan axios.get yerine api.ts'deki getEvents fonksiyonunu kullanalÄ±m
        const response = await getEvents();
        
        const backendEvents: BackendEvent[] = response.data;
        
        // Backend verilerini frontend formatÄ±na dÃ¶nÃ¼ÅŸtÃ¼r
        const transformedEvents: Event[] = backendEvents.map((event: BackendEvent) => {
          // event_datetime'i tarih ve saat olarak ayÄ±r
          const eventDate = new Date(event.event_datetime);
          
          // GÃ¶rsel URL'sini tam yola Ã§evir
          const fullImageUrl = getFullImageUrl(event.image_url);
          
          return {
            id: event.id,
            title: event.title,
            artist: event.artist || 'SanatÃ§Ä± Bilgisi Yok',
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
            // GÃ¶rsel URL'sini tam yola Ã§evir
            image: fullImageUrl,
            ticketUrl: event.ticket_url,
            has_details_page: event.has_details_page || false,
          };
        });
        
        setEvents(transformedEvents);
    } catch (error) {
      console.error("Etkinlik verileri yÃ¼klenirken hata oluÅŸtu:", error);
      setError("Etkinlik verileri yÃ¼klenemedi.");
      // Hata durumunda boÅŸ dizi gÃ¶ster (dummy data yerine)
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };
  
  fetchEvents();
}, [propEvents]);
  
  // Bilet satÄ±ÅŸ modalÄ±nÄ± gÃ¶ster veya detay sayfasÄ±na yÃ¶nlendir
  const handleTicketButtonClick = (event: Event, e: React.MouseEvent) => {
    e.stopPropagation(); // Event bubbling'i durdur
    
    if (event.has_details_page) {
      // Detay sayfasÄ± varsa, doÄŸrudan o sayfaya yÃ¶nlendir
      navigate(`/events/${event.id}`);
    } else {
      // Detay sayfasÄ± yoksa modal gÃ¶ster
      setActiveEvent(event);
      setIsModalOpen(true);
    }
  };
  
  // Bilet satÄ±ÅŸ sayfasÄ±na yÃ¶nlendir
  const handleConfirmNavigation = () => {
    if (activeEvent?.ticketUrl) {
      window.open(activeEvent.ticketUrl, '_blank');
    } else {
      window.open(defaultTicketUrl, '_blank');
    }
    setIsModalOpen(false);
  };
  
  // Animasyon varyantlarÄ±
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };
  
  const cardVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 50,
        damping: 10
      }
    }
  };

  // KartÄ± render et - has_details_page durumuna gÃ¶re farklÄ± ÅŸekillerde
  const renderEventCard = (event: Event) => {
    // Kart iÃ§eriÄŸi
    const cardContent = (
      <>
        {/* Event resmi */}
        <div className="h-52 relative overflow-hidden">
          {event.image ? (
            <motion.img
              src={event.image} 
              alt={event.title} 
              className="w-full h-full object-cover rounded-t-xl"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.3 }}
              loading="eager"
              onError={(e) => {
                // Hata ayÄ±klama bilgilerini gÃ¶ster
                console.error(`GÃ¶rsel yÃ¼klenemedi: ${event.image}`);
                
                // Fallback iÃ§in harf avatarÄ± gÃ¶ster
                e.currentTarget.style.display = 'none';
                const parentElement = e.currentTarget.parentElement;
                if (parentElement) {
                  parentElement.classList.add('avatar-fallback');
                  const eventInitial = event.artist.charAt(0) || 'E';
                  parentElement.innerHTML = `<div class="flex items-center justify-center w-full h-full bg-accent/10 text-5xl font-bold text-white">${eventInitial}</div>`;
                }
              }}
            />
          ) : (
            <div className="avatar-fallback flex items-center justify-center w-full h-full bg-accent/10">
              <span className="text-5xl font-bold text-white">{event.artist.charAt(0) || 'E'}</span>
            </div>
          )}
          
          {/* Gradyan overlay - OpaklÄ±ÄŸÄ± azalttÄ±k */}
          <div className="absolute inset-0 bg-gradient-to-t from-primary-dark via-primary-dark/40 to-transparent opacity-20 group-hover:opacity-10 transition-opacity duration-300"></div>
        </div>
        
        {/* Event bilgileri */}
        <div className="p-6">
          <h3 className="text-xl font-bold mb-2 text-white group-hover:text-accent transition-colors duration-300">
            {event.title}
          </h3>
          
          <div className="flex flex-col space-y-2 mb-4">
            <p className="text-accent">{event.artist}</p>
            <p className="text-white/70 text-sm">{event.location}</p>
            <div className="flex items-center text-white/70 text-sm">
              <svg 
                className="w-4 h-4 mr-2 text-accent" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {event.date}, {event.time}
            </div>
          </div>
          
          <Button 
            variant="baroque"
            className="w-full"
            onClick={(e) => handleTicketButtonClick(event, e)}
          >
            {event.has_details_page ? "DetaylarÄ± GÃ¶r" : "Bilet Al"}
          </Button>
        </div>
      </>
    );

    // Kart container sÄ±nÄ±fÄ± - TÃ¼m kartlar iÃ§in cursor-pointer ekliyoruz
    const cardClass = `relative h-full bg-primary-light/10 backdrop-blur-sm rounded-xl overflow-hidden shadow-lg hover:shadow-xl hover:shadow-accent/10 transition-all duration-300 border border-white/5 hover:border-accent/20 cursor-pointer`;
    
    // EÄŸer detay sayfasÄ± varsa Link ile sarmala
    if (event.has_details_page) {
      return (
        <motion.div 
          key={event.id}
          className="group"
          variants={cardVariants}
        >
          <Link to={`/events/${event.id}`} className="block h-full">
            <div className={cardClass}>
            {cardContent}
            </div>
          </Link>
        </motion.div>
      );
    }
    
    // Detay sayfasÄ± yoksa doÄŸrudan render et
    return (
      <motion.div 
        key={event.id}
        className="group"
        variants={cardVariants}
      >
        <div className={cardClass}>
        {cardContent}
        </div>
      </motion.div>
    );
  };

  return (
    <section id="events" className="py-10 sm:py-14 md:py-20 relative bg-gradient-to-b from-[#004080] to-[#002B50] min-h-[400px] sm:min-h-[500px]">
      {/* Dekoratif arka plan efektleri */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 right-0 w-40 sm:w-56 md:w-72 h-40 sm:h-56 md:h-72 rounded-full bg-[#1A4980] opacity-20 blur-3xl -translate-y-1/2 translate-x-1/4"></div>
        <div className="absolute bottom-1/3 left-1/4 w-56 sm:w-72 md:w-96 h-56 sm:h-72 md:h-96 rounded-full bg-[#1A4980] opacity-20 blur-3xl translate-y-1/4"></div>
        
        {/* AltÄ±n parÄ±ltÄ±larÄ± */}
        <div className="absolute top-1/2 left-0 w-32 sm:w-40 md:w-48 h-32 sm:h-40 md:h-48 bg-gradient-to-r from-[#A97142]/20 via-[#F7E27C]/10 to-transparent rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/3 w-40 sm:w-56 md:w-64 h-40 sm:h-56 md:h-64 bg-gradient-to-l from-[#A97142]/10 via-[#F7E27C]/5 to-transparent rounded-full blur-3xl"></div>
      </div>
      
      <div className="container mx-auto px-4 sm:px-6 md:px-8 relative z-10">
        <motion.div 
          className="text-center max-w-xs sm:max-w-lg md:max-w-3xl mx-auto mb-8 sm:mb-12 md:mb-16"
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 sm:mb-3 font-serif bg-gradient-to-r from-[#A97142] to-[#F7E27C] text-transparent bg-clip-text drop-shadow-sm">{title}</h2>
          <p className="text-base sm:text-lg md:text-xl text-[#F7E27C]/80 font-serif">{subtitle}</p>
        </motion.div>
        
        {/* YÃ¼kleniyor durumu */}
        {loading ? (
          <div className="flex justify-center items-center py-8 sm:py-10 md:py-12">
            <div className="animate-pulse text-white text-center">
              <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 border-t-2 border-b-2 border-blue-300 rounded-full animate-spin mb-3 sm:mb-4 mx-auto"></div>
              <p className="text-sm sm:text-base">Etkinlikler yÃ¼kleniyor...</p>
            </div>
          </div>
        ) : (
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 md:gap-8"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {events.map((event) => renderEventCard(event))}
          </motion.div>
        )}
        
        {/* Hata mesajÄ± */}
        {error && (
          <div className="bg-red-900/20 border border-red-800 text-red-200 p-3 sm:p-4 rounded-lg my-3 sm:my-4 text-center text-sm sm:text-base">
            {error}
          </div>
        )}
        
        {/* TÃ¼m etkinlikler butonu */}
        {showAllButton && events.length > 0 && (
          <div className="text-center mt-8 sm:mt-10 md:mt-12">
            <Link to="/events">
              <Button 
                variant="baroque"
                size="md"
                className="px-6 sm:px-8 py-2 sm:py-3 text-sm sm:text-base touch-manipulation"
              >
                TÃ¼m Etkinlikleri GÃ¶ster
              </Button>
            </Link>
          </div>
        )}
      </div>
      
      {/* Bilet satÄ±n alma modalÄ± - ArtÄ±k sadece detay sayfasÄ± olmayan etkinlikler iÃ§in gÃ¶steriliyor */}
      {activeEvent && !activeEvent.has_details_page && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Bilet SatÄ±n Al"
          message={`${activeEvent.title} etkinliÄŸi iÃ§in bilet satÄ±ÅŸ sayfasÄ±na yÃ¶nlendirileceksiniz.`}
          cancelText="Ä°ptal"
          confirmText="Devam Et"
          onConfirm={handleConfirmNavigation}
        />
      )}
    </section>
  );
};

export default Events; 
