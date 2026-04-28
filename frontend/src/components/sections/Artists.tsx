import React, { useEffect, useState, useCallback, useMemo } from 'react';
import './artists.css';
import ArtistCard from './ArtistCard';
import { getArtists, fixImageUrl } from '../../api/api';

interface Artist {
  id: number;
  name: string;
  image: string;
}

// Backend'den gelecek veri formatÄ±
interface BackendArtist {
  id: number;
  name: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

interface ArtistsProps {
  title?: string;
  artists?: Artist[];
}

// GÃ¶rsel URL'sini tam yola Ã§eviren fonksiyon - fixImageUrl'i wrap edip undefined durumunu ele alÄ±yoruz
const getFullImageUrl = (imageUrl: string | undefined): string => {
  if (!imageUrl) return '';
  return fixImageUrl(imageUrl);
};

// SanatÃ§Ä± ArayÃ¼zÃ¼nÃ¼ export ediyoruz
export type { Artist };

// API'den gelen sanatÃ§Ä± verilerini kullanacak ana bileÅŸen
export const Artists = React.memo(({ title = "SanatÃ§Ä±lar", artists: initialArtists }: ArtistsProps) => {
  // State'leri tanÄ±mla
  const [artists, setArtists] = useState<Artist[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [isSmallMobile, setIsSmallMobile] = useState<boolean>(false);
  const [highlightedArtist, setHighlightedArtist] = useState<number | null>(null);
  const [activeArtistIndex, setActiveArtistIndex] = useState<number>(-1); // BaÅŸlangÄ±Ã§ta -1, sanatÃ§Ä±lar yÃ¼klenince en soldaki seÃ§ilecek

  // Mobil cihaz tespiti iÃ§in
  useEffect(() => {
    const checkDeviceSize = () => {
      setIsMobile(window.innerWidth < 768);
      setIsSmallMobile(window.innerWidth < 480);
    };
    checkDeviceSize();
    window.addEventListener('resize', checkDeviceSize);
    return () => window.removeEventListener('resize', checkDeviceSize);
  }, []);

  // API'den veri Ã§ekme
  useEffect(() => {
    // Ã–nbellekten verileri kontrol et
    const cachedData = localStorage.getItem('artists_cache');
    if (cachedData) {
      try {
        const { timestamp, data } = JSON.parse(cachedData);
        // EÄŸer Ã¶nbellek 5 dakikadan eski deÄŸilse kullan
        if (Date.now() - timestamp < 5 * 60 * 1000) {
          setArtists(data);
          setIsLoading(false);
          setError(null);
          
          // En soldaki sanatÃ§Ä±yÄ± seÃ§
          if (data.length > 0) {
            setActiveArtistIndex(0);
          }
          
          // Arka planda gÃ¼ncelleme yap
          setTimeout(() => fetchArtists(false), 100);
          return;
        }
      } catch (e) {
        console.error('Ã–nbellek okuma hatasÄ±:', e);
      }
    }
    
    fetchArtists(true);
  }, [initialArtists]);

  // SanatÃ§Ä± verilerini getiren fonksiyon
  const fetchArtists = async (showLoading = true) => {
    // EÄŸer baÅŸlangÄ±Ã§ sanatÃ§Ä± listesi prop olarak verilmiÅŸse onu kullan
    if (initialArtists && initialArtists.length > 0) {
      setArtists(initialArtists);
      // En soldaki sanatÃ§Ä±yÄ± seÃ§
      setActiveArtistIndex(0);
      setIsLoading(false);
      return;
    }

    try {
      if (showLoading) {
        setIsLoading(true);
      }
      
      // api.ts modÃ¼lÃ¼nÃ¼ kullan
      const response = await getArtists();
      
      // API'den gelen resimlerin tam URL'ini oluÅŸtur
      const artistsWithImages = response.data.map((artist: BackendArtist) => ({
        id: artist.id,
        name: artist.name,
        image: getFullImageUrl(artist.image_url)
      }));
      
      // Veriyi localStorage'a Ã¶nbellekleme
      localStorage.setItem('artists_cache', JSON.stringify({
        timestamp: Date.now(),
        data: artistsWithImages
      }));
      
      setArtists(artistsWithImages);
      
      // En soldaki sanatÃ§Ä±yÄ± seÃ§
      if (artistsWithImages.length > 0) {
        setActiveArtistIndex(0);
      }
      
      setError(null);
    } catch (err) {
      console.error('SanatÃ§Ä±lar yÃ¼klenirken hata:', err);
      
      if (showLoading) {
        // Ã–nbellekteki verileri kontrol et
        const cachedData = localStorage.getItem('artists_cache');
        if (cachedData) {
          try {
            const { timestamp, data } = JSON.parse(cachedData);
            // EÄŸer Ã¶nbellek 30 dakikadan eski deÄŸilse kullan
            if (Date.now() - timestamp < 30 * 60 * 1000) {
              setArtists(data);
              // En soldaki sanatÃ§Ä±yÄ± seÃ§
              if (data.length > 0) {
                setActiveArtistIndex(0);
              }
              setError('SanatÃ§Ä±lar gÃ¼ncellenirken bir sorun oluÅŸtu. Ã–nbellek kullanÄ±lÄ±yor.');
              return;
            }
          } catch (e) {
            console.error('Ã–nbellek okuma hatasÄ±:', e);
          }
        }
        
        setError('SanatÃ§Ä±lar yÃ¼klenirken bir hata oluÅŸtu. LÃ¼tfen daha sonra tekrar deneyin.');
        setArtists([]);
      }
    } finally {
      if (showLoading) {
        setIsLoading(false);
      }
    }
  };

  // Dokunmatik kaydÄ±rma desteÄŸi iÃ§in
  useEffect(() => {
    if (isMobile) {
      let startX = 0;
      let scrollLeft = 0;
      const container = document.querySelector('.artists-container');
      
      if (!container) return;
      
      const handleTouchStart = (e: Event) => {
        const touchEvent = e as unknown as TouchEvent;
        startX = touchEvent.touches[0].pageX - (container as HTMLElement).offsetLeft;
        scrollLeft = (container as HTMLElement).scrollLeft;
      };
      
      const handleTouchMove = (e: Event) => {
        if (startX === 0) return;
        const touchEvent = e as unknown as TouchEvent;
        const x = touchEvent.touches[0].pageX - (container as HTMLElement).offsetLeft;
        const walk = (x - startX) * 2; // KaydÄ±rma hÄ±zÄ±
        (container as HTMLElement).scrollLeft = scrollLeft - walk;
        e.preventDefault();
      };
      
      container.addEventListener('touchstart', handleTouchStart);
      container.addEventListener('touchmove', handleTouchMove);
      
      return () => {
        container.removeEventListener('touchstart', handleTouchStart);
        container.removeEventListener('touchmove', handleTouchMove);
      };
    }
  }, [isMobile, artists]);

  // Mouse event handler'larÄ± (useCallback ile optimize edilmiÅŸ)
  const handleMouseEnter = useCallback((id: number) => {
    setHighlightedArtist(id);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHighlightedArtist(null);
  }, []);

  // Ä°leri-geri butonlarÄ± iÃ§in event handler'lar
  const goToPreviousArtist = useCallback(() => {
    setActiveArtistIndex(prev => {
      // BaÅŸa dÃ¶n
      if (prev === 0) return artists.length - 1;
      return prev - 1;
    });
  }, [artists.length]);

  const goToNextArtist = useCallback(() => {
    setActiveArtistIndex(prev => {
      // Sona ulaÅŸÄ±nca baÅŸa dÃ¶n
      if (prev === artists.length - 1) return 0;
      return prev + 1;
    });
  }, [artists.length]);

  // Aktif sanatÃ§Ä± kartÄ±na scroll yap
  useEffect(() => {
    if (artists.length > 0) {
      const activeArtistId = artists[activeArtistIndex]?.id;
      if (activeArtistId) {
        // KartÄ±n wrapper elementini bul
        const cardElement = document.querySelector(`[data-artist-id="${activeArtistId}"]`);
        if (cardElement) {
          // Aktif kartÄ± highlight et
          setHighlightedArtist(activeArtistId);
          
          // Mobil cihazlarda otomatik kaydÄ±rma
          if (isMobile) {
            cardElement.scrollIntoView({ 
              behavior: 'smooth', 
              block: 'nearest',
              inline: 'center' 
            });
          }
        }
      }
    }
  }, [activeArtistIndex, artists, isMobile]);

  // SanatÃ§Ä± sayÄ±sÄ±na gÃ¶re container yÃ¼ksekliÄŸini ayarla
  const containerHeight = useMemo(() => {
    if (isSmallMobile) {
      return Math.max(280, artists.length > 8 ? 320 : 280);
    }
    if (isMobile) {
      return Math.max(320, artists.length > 8 ? 380 : 320);
    }
    // MasaÃ¼stÃ¼ iÃ§in orijinal deÄŸerler
    return Math.max(420, artists.length > 10 ? 500 : 420);
  }, [artists.length, isMobile, isSmallMobile]);

  // Ãœst Ã¼ste binme miktarÄ±nÄ± dinamik olarak hesapla
  const overlapAmount = useMemo(() => {
    if (isSmallMobile) {
      return Math.min(20, Math.max(5, (artists.length - 3) * 2));
    }
    if (isMobile) {
      return Math.min(30, Math.max(10, (artists.length - 3) * 3));
    }
    // MasaÃ¼stÃ¼ iÃ§in orijinal hesaplama
    return Math.min(60, Math.max(30, (artists.length - 3) * 5));
  }, [artists.length, isMobile, isSmallMobile]);

  // YÃ¼kleniyor durumu
  if (isLoading) {
    return (
      <section className="w-full py-8 sm:py-10 md:py-12 bg-gradient-to-b from-[#001f3f] to-[#002b5c] text-white overflow-hidden min-h-[400px] sm:min-h-[500px] md:min-h-[600px] tilted-section">
        <div className="container mx-auto px-4 tilted-content">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-6 sm:mb-8 tracking-tight text-center text-white">
            {title}
          </h2>
          <div className="flex justify-center">
            <div className="animate-pulse text-base sm:text-lg md:text-xl text-white">YÃ¼kleniyor...</div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="portrait-cards-section py-8 sm:py-12 md:py-16 bg-gradient-to-b from-[#001f3f] to-[#002b5c] text-white min-h-[400px] sm:min-h-[500px] md:min-h-[600px] tilted-section">
      <div className="container mx-auto px-4 md:px-6 lg:px-10 tilted-content">
        {error && (
          <div className="bg-red-900/20 border border-red-900 text-red-200 px-4 py-2 rounded mb-4 text-sm sm:text-base">
            {error}
          </div>
        )}

        {/* BaÅŸlÄ±k */}
        <div className="mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-center font-serif bg-gradient-to-r from-[#A97142] to-[#F7E27C] text-transparent bg-clip-text drop-shadow-sm">
            {title}
          </h2>
        </div>

        {/* Kartlar konteyneri - Mobil uyumlu */}
        <div className="relative">
          <div 
            className="artists-container hide-scrollbar scroll-smooth overflow-x-auto overflow-y-visible mx-auto flex justify-start md:justify-center pl-4 md:pl-0"
            style={{
              "--overlap": `${overlapAmount}px`,
              "--total-artists": artists.length,
              height: `${containerHeight}px`
            } as React.CSSProperties}
          >
            {artists.map((artist, index) => {
              // Kart sÄ±rasÄ±na gÃ¶re z-indexini hesapla - sonraki kartlar Ã¼stte olsun
              const zIndex = index + 1;
              const isActive = index === activeArtistIndex;
              
              return (
                <div 
                  key={artist.id} 
                  data-artist-id={artist.id}
                  className={`artist-card-wrapper ${isActive ? 'active-artist' : ''}`}
                  onMouseEnter={() => handleMouseEnter(artist.id)}
                  onMouseLeave={handleMouseLeave}
                  style={{
                    zIndex: highlightedArtist === artist.id || isActive ? 100 : zIndex,
                    transform: isActive ? (isMobile ? 'translateY(-5px)' : 'translateY(-10px)') : 'none',
                    transition: 'transform 0.3s ease-out, z-index 0.2s'
                  }}
                >
                  <ArtistCard
                    artist={artist}
                    isMobile={isMobile}
                    isSmallMobile={isSmallMobile}
                    isHighlighted={highlightedArtist === artist.id || isActive}
                  />
                </div>
              );
            })}
          </div>
          
          {/* MasaÃ¼stÃ¼ ileri-geri butonlarÄ± (sadece geniÅŸ ekranlarda) */}
          <div className="hidden lg:block">
            <button 
              className="absolute left-[-60px] top-1/2 transform -translate-y-1/2 z-50 transition-all hover:scale-110 focus:outline-none"
              onClick={goToPreviousArtist}
              aria-label="Ã–nceki SanatÃ§Ä±lar"
            >
              <img src="/frames/geri.png" alt="Ã–nceki" className="w-12 h-auto lg:w-16" />
            </button>
            
            <button 
              className="absolute right-[-60px] top-1/2 transform -translate-y-1/2 z-50 transition-all hover:scale-110 focus:outline-none"
              onClick={goToNextArtist}
              aria-label="Sonraki SanatÃ§Ä±lar"
            >
              <img src="/frames/ileri.png" alt="Sonraki" className="w-12 h-auto lg:w-16" />
            </button>
          </div>
          
          {/* Mobil iÃ§in alttan ileri-geri butonlarÄ± */}
          <div className="lg:hidden flex justify-center mt-4 mb-4 space-x-6">
            <button 
              className="transition-all hover:scale-110 bg-black/30 rounded-full p-3 focus:outline-none touch-manipulation z-50"
              onClick={goToPreviousArtist}
              aria-label="Ã–nceki SanatÃ§Ä±lar"
            >
              <img src="/frames/geri.png" alt="Ã–nceki" className="w-8 h-auto" />
            </button>
            
            <button 
              className="transition-all hover:scale-110 bg-black/30 rounded-full p-3 focus:outline-none touch-manipulation z-50"
              onClick={goToNextArtist}
              aria-label="Sonraki SanatÃ§Ä±lar"
            >
              <img src="/frames/ileri.png" alt="Sonraki" className="w-8 h-auto" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
});

export default Artists; 
