import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { Event } from '../components/sections/Events';
import { motion } from 'framer-motion';
import Button from '../components/ui/Button';
import { Modal } from '../components/ui';
import { backendUrl } from '../config';
import { fixImageUrl, getEvents } from '../api/api';

// API base URL
const API_BASE_URL = `${backendUrl}/api/v1`;
// Backend temel URL
const BACKEND_BASE_URL = backendUrl;

// GÃ¶rsel URL'sini tam yola Ã§eviren fonksiyon
const getFullImageUrl = (imageUrl: string | undefined): string => {
  if (!imageUrl) return '';
  return fixImageUrl(imageUrl);
};

// Backend'den gelen etkinlik verisi
interface BackendEvent {
  id: number;
  title: string;
  artist: string;
  location: string;
  event_datetime: string;
  image_url?: string;
  ticket_url?: string;
  has_details_page?: boolean;
  content_data?: any;
}

const EventsPage: React.FC = () => {
  // Bilet satÄ±ÅŸ URL'i - EÄŸer event'in kendi ticketUrl'i yoksa bu kullanÄ±lÄ±r
  const defaultTicketUrl = 'https://www.biletix.com/mekan/YJ/TURKIYE/tr';
  // React Router navigate hook'u
  const navigate = useNavigate();
  
  // Events state'i
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modal durumu
  const [isModalOpen, setIsModalOpen] = useState(false);
  // Aktif etkinlik
  const [activeEvent, setActiveEvent] = useState<Event | null>(null);

  useEffect(() => {
    const fetchAllEvents = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Backend API'den tÃ¼m etkinlikleri Ã§ek
        console.log("TÃ¼m etkinlikler Ã§ekiliyor");
        const response = await getEvents();
        console.log("API'den gelen yanÄ±t:", response.data);
        
        const backendEvents = response.data;
        
        // Backend verilerini frontend formatÄ±na dÃ¶nÃ¼ÅŸtÃ¼r
        const transformedEvents: Event[] = backendEvents.map((event: BackendEvent) => {
          // event_datetime'i tarih ve saat olarak ayÄ±r
          const eventDate = new Date(event.event_datetime);
          
          // GÃ¶rsel URL'sini tam yola Ã§evir ve konsola logla
          const fullImageUrl = getFullImageUrl(event.image_url);
          console.log(`Etkinlik ${event.id}: GÃ¶rsel URL = ${event.image_url} -> Tam URL: ${fullImageUrl}`);
          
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
            has_details_page: event.has_details_page || false
          };
        });
        
        // Etkinlikleri tarihe gÃ¶re sÄ±rala (yakÄ±n tarihler Ã¶nce)
        const sortedEvents = transformedEvents.sort((a, b) => {
          const dateA = new Date(`${a.date} ${a.time}`);
          const dateB = new Date(`${b.date} ${b.time}`);
          return dateA.getTime() - dateB.getTime(); 
        });
        
        setEvents(sortedEvents);
      } catch (error) {
        console.error("Etkinlik verileri yÃ¼klenirken hata oluÅŸtu:", error);
        setError("Etkinlik verileri yÃ¼klenemedi.");
        // Hata durumunda boÅŸ dizi kullan
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAllEvents();
  }, []);
  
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

  // Etkinlik kartÄ± bileÅŸeni - has_details_page durumuna gÃ¶re farklÄ± ÅŸekillerde render eder
  const renderEventCard = (event: Event, index: number) => {
    // Kart iÃ§eriÄŸi
    const cardContent = (
      <>
        {/* Event resmi */}
        <div className="h-52 relative overflow-hidden">
          {event.image ? (
            <motion.img
              src={event.image}
              alt={event.title}
              className="w-full h-full object-cover"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.5 }}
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
          
          {/* Gradyan overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-primary-dark via-primary-dark/50 to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300"></div>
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
          
          <motion.div
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Button 
              variant="baroque" 
              className="w-full"
              onClick={(e) => handleTicketButtonClick(event, e)}
            >
              {event.has_details_page ? "DetaylarÄ± GÃ¶r" : "Bilet Al"}
            </Button>
          </motion.div>
        </div>
      </>
    );

    // Kart container sÄ±nÄ±fÄ± - TÃ¼m kartlar iÃ§in cursor-pointer ekliyoruz
    const cardClass = `relative h-full bg-primary-light/10 backdrop-blur-sm rounded-xl overflow-hidden shadow-lg hover:shadow-xl hover:shadow-accent/10 transition-all duration-300 border border-white/5 hover:border-accent/20 cursor-pointer`;
    
    // Animasyon
    const cardAnimation = {
      initial: { opacity: 0, y: 50 },
      animate: { 
        opacity: 1, 
        y: 0,
        transition: { 
          delay: Math.min(index * 0.1, 1), 
          duration: 0.5,
          type: 'spring',
          stiffness: 50,
          damping: 10
        }
      },
      whileHover: { y: -10, transition: { duration: 0.3 } }
    };
    
    // EÄŸer detay sayfasÄ± varsa Link ile sarmala
    if (event.has_details_page) {
      return (
        <motion.div 
          key={event.id}
          className="group"
          initial={cardAnimation.initial}
          animate={cardAnimation.animate}
          whileHover={cardAnimation.whileHover}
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
        initial={cardAnimation.initial}
        animate={cardAnimation.animate}
      >
        <div className={cardClass}>
          {cardContent}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary to-primary-dark">
      <Navbar />
      
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center max-w-3xl mx-auto mb-16"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.h1 
              className="text-4xl md:text-5xl font-bold mb-4 gradient-text inline-block"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              TÃ¼m Etkinlikler
            </motion.h1>
            <motion.p 
              className="text-white/80 text-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              Live Music Venue'da gerÃ§ekleÅŸecek tÃ¼m etkinliklere gÃ¶z atÄ±n ve yerlerinizi ayÄ±rtÄ±n
            </motion.p>
          </motion.div>
          
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : error ? (
            <div className="text-center p-10 bg-primary-light/10 rounded-xl">
              <p className="text-white/70">{error}</p>
              <button 
                className="mt-4 px-6 py-3 bg-gradient-to-b from-[#A97142] to-[#F7E27C] text-[#331800] border-2 border-[#F7E27C]/80 rounded-lg shadow-[0_0_10px_rgba(247,226,124,0.3),inset_0_0_10px_rgba(247,226,124,0.2)] hover:shadow-[0_0_15px_rgba(247,226,124,0.5),inset_0_0_15px_rgba(247,226,124,0.3)] font-serif tracking-wide transition-all duration-300"
                onClick={() => window.location.reload()}
              >
                Yeniden Dene
              </button>
            </div>
          ) : (
            <>
              {events.length === 0 ? (
                <div className="text-center p-10 bg-primary-light/10 rounded-xl">
                  <p className="text-white/70">HenÃ¼z etkinlik bulunmuyor.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                  {events.map((event, index) => renderEventCard(event, index))}
                </div>
              )}
            </>
          )}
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
          instagram: 'https://www.instagram.com/venue.example/',
          facebook: 'https://www.facebook.com/people/Live Music Venue/61575289627766/?mibextid=wwXIfr&rdid=cLiqHts3w0scODLs&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F16AJnZRtPT%2F%3Fmibextid%3DwwXIfr',
          tiktok: 'https://www.tiktok.com/@venue.example?_t=ZS-8vvCUhh8Vro&_r=1'
        }}
      />
      
      {/* Bilet satÄ±ÅŸ uyarÄ± modalÄ± - sadece detay sayfasÄ± olmayan etkinlikler iÃ§in */}
      {activeEvent && !activeEvent.has_details_page && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="DÄ±ÅŸ BaÄŸlantÄ± UyarÄ±sÄ±"
          message="DÄ±ÅŸ bir baÄŸlantÄ±ya yÃ¶nlendiriliyorsunuz: biletix.com. Devam etmek istiyor musunuz?"
          cancelText="Ä°ptal" 
          confirmText="Devam Et"
          onConfirm={handleConfirmNavigation}
        />
      )}
    </div>
  );
};

export default EventsPage; 
