import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import api, { fixImageUrl } from '../../api/api';

// Hero slider iÃ§in medya tipi
export interface HeroMedia {
  id: string;
  mediaSource: {
    type: 'video' | 'image' | null;
    src: string | null;
  };
  mobilMediaSource?: {
    type: 'video' | 'image' | null;
    src: string | null;
  };
  title?: string;
  description?: string;
  is_active?: boolean;
}

// VarsayÄ±lan dummy medya listesi
const defaultMediaList: HeroMedia[] = [];

const Hero: React.FC = () => {
  // Slider medya listesi - varsayÄ±lan deÄŸer olarak boÅŸ dizi kullanÄ±yoruz
  const [mediaList, setMediaList] = useState<HeroMedia[]>([]);
  // Aktif slider indexi
  const [activeIndex, setActiveIndex] = useState(0);
  // YÃ¼kleniyor durumu
  const [isLoading, setIsLoading] = useState(true);
  // Hata durumu
  const [error, setError] = useState<string | null>(null);
  // Video referanslarÄ±nÄ± tutmak iÃ§in dizi
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  // Sesi aÃ§ma butonu iÃ§in state
  const [showUnmute, setShowUnmute] = useState(false);
  // Video oynatma/durdurma ve ses kontrolÃ¼ iÃ§in state
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  // Ses seviyesi iÃ§in state
  const [volume, setVolume] = useState(1);

  // Komponent mount edildiÄŸinde medya dosyalarÄ±nÄ± yÃ¼kle
  useEffect(() => {
    const loadMedia = async () => {
      setIsLoading(true);
      
      try {
        // API'den verileri Ã§ek (api instance kullanÄ±larak)
        const response = await api.get('/hero-media');
        console.log('Hero API yanÄ±tÄ±:', response.data);
        
        if (response.data && Array.isArray(response.data) && response.data.length > 0) {
          // API'den gelen veriyi Hero iÃ§in doÄŸru formata dÃ¶nÃ¼ÅŸtÃ¼r
          const formattedMedia: HeroMedia[] = response.data.map((item: any) => {
            // Her Ã¶ÄŸenin mobil_media_url deÄŸerini detaylÄ± loglama
            console.log(`ID ${item.id} iÃ§in mobil url:`, item.mobil_media_url, 
                        `mobil type:`, item.mobil_media_type);
            
            return {
              id: item.id.toString(),
              mediaSource: {
                type: item.media_type || 'image',
                src: fixImageUrl(item.media_url || null)
              },
              mobilMediaSource: item.mobil_media_url ? {
                type: item.mobil_media_type || item.media_type || 'image',
                src: fixImageUrl(item.mobil_media_url)
              } : undefined,
              title: item.title || "",
              description: item.description || "",
              is_active: item.is_active !== undefined ? item.is_active : true
            };
          });
          
          console.log('FormatlanmÄ±ÅŸ hero medya:', formattedMedia);
          setMediaList(formattedMedia);
        } else {
          console.log('API yanÄ±tÄ± boÅŸ ya da dizi deÄŸil, boÅŸ liste kullanÄ±yorum');
          setMediaList([]);
        }
      } catch (error) {
        console.error('Hero slider verileri yÃ¼klenirken hata:', error);
        setError('Medya yÃ¼klenirken bir hata oluÅŸtu');
        setMediaList([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadMedia();
  }, []);

  // Otomatik slider geÃ§iÅŸi
  useEffect(() => {
    // Medya listesi boÅŸsa veya dizi deÄŸilse, return et
    if (!Array.isArray(mediaList) || mediaList.length <= 1) return;
    
    const interval = setInterval(() => {
      setActiveIndex(prevIndex => (prevIndex + 1) % mediaList.length);
    }, 8000); // 8 saniyede bir sonraki slide geÃ§
    
    return () => clearInterval(interval);
  }, [mediaList]);

  // Aktif video deÄŸiÅŸtiÄŸinde veya slider deÄŸiÅŸtiÄŸinde sesi aÃ§ma butonunu kontrol et
  useEffect(() => {
    const currentMedia = mediaList[activeIndex];
    if (currentMedia && currentMedia.mediaSource.type === 'video') {
      setShowUnmute(true);
    } else {
      setShowUnmute(false);
    }
  }, [activeIndex, mediaList]);

  // Aktif video deÄŸiÅŸtiÄŸinde otomatik baÅŸlat ve mute et
  useEffect(() => {
    const video = videoRefs.current[activeIndex];
    if (video) {
      video.muted = true;
      setIsMuted(true);
      video.play();
      setIsVideoPlaying(true);
    }
  }, [activeIndex]);

  // Ses seviyesi deÄŸiÅŸince video'ya uygula
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    const video = videoRefs.current[activeIndex];
    if (video) {
      video.volume = newVolume;
      if (newVolume === 0) {
        video.muted = true;
        setIsMuted(true);
      } else {
        video.muted = false;
        setIsMuted(false);
      }
    }
  };

  // Aktif video deÄŸiÅŸtiÄŸinde volume'u uygula
  useEffect(() => {
    const video = videoRefs.current[activeIndex];
    if (video) {
      video.volume = volume;
    }
  }, [activeIndex, volume]);

  // Dot butonlarÄ±yla manuel slider geÃ§iÅŸi
  const handleDotClick = (index: number) => {
    setActiveIndex(index);
  };

  // Sesi aÃ§ma fonksiyonu
  const handleUnmute = () => {
    const video = videoRefs.current[activeIndex];
    if (video) {
      video.muted = false;
      video.volume = 1;
      video.play();
      setShowUnmute(false);
    }
  };

  // Video oynatma/durdurma fonksiyonu (video alanÄ±na tÄ±klama)
  const handleVideoClick = () => {
    const video = videoRefs.current[activeIndex];
    if (video) {
      if (video.paused) {
        video.play();
        setIsVideoPlaying(true);
      } else {
        video.pause();
        setIsVideoPlaying(false);
      }
    }
  };

  // Ses aÃ§/kapa fonksiyonu
  const handleMuteToggle = () => {
    const video = videoRefs.current[activeIndex];
    if (video) {
      video.muted = !video.muted;
      setIsMuted(video.muted);
      if (!video.muted) video.volume = 1;
    }
  };

  return (
    <section id="home" className="relative min-h-[500px] h-[calc(100vh-40px)] pt-[40px] sm:pt-[60px] md:pt-[80px] overflow-hidden">
      {/* Arka plan dekorlarÄ± ve gradient geÃ§iÅŸleri */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#001F3A] via-[#003366] to-[#004080] z-0"></div>
      
      {/* AltÄ±n parÄ±ltÄ±larÄ± (saÄŸ taraf) */}
      <div className="absolute top-1/4 right-0 w-40 sm:w-60 md:w-96 h-40 sm:h-60 md:h-96 bg-gradient-to-tl from-[#A97142]/30 via-[#F7E27C]/20 to-transparent rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/3 right-10 w-32 sm:w-48 md:w-64 h-32 sm:h-48 md:h-64 bg-gradient-to-l from-[#F7E27C]/30 to-transparent rounded-full blur-3xl"></div>
      
      {/* AltÄ±n parÄ±ltÄ±larÄ± (sol taraf) */}
      <div className="absolute bottom-1/2 sm:top-3/4 left-0 w-32 sm:w-48 md:w-72 h-32 sm:h-48 md:h-72 bg-gradient-to-r from-[#A97142]/20 via-[#F7E27C]/10 to-transparent rounded-full blur-3xl"></div>
      
      {/* GÃ¶kyÃ¼zÃ¼ efektleri - yÄ±ldÄ±zlar ve Ä±ÅŸÄ±k Ã§izgileri */}
      <div className="absolute inset-0 opacity-20" style={{ 
        background: 'radial-gradient(circle at 20% 80%, transparent 0%, transparent 70%, rgba(247, 226, 124, 0.1) 100%), linear-gradient(to right, transparent, transparent), radial-gradient(circle at 80% 10%, transparent 0%, transparent 70%, rgba(247, 226, 124, 0.05) 100%)', 
        backgroundSize: '100% 100%, 100% 100%, 100% 100%',
      }}></div>
      
      {/* KÃ¼Ã§Ã¼k, rastgele noktalÄ± yÄ±ldÄ±zlar */}
      <div className="absolute inset-0">
        {Array.from({ length: 50 }).map((_, index) => (
          <div 
            key={index}
            className="absolute bg-white rounded-full opacity-70"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              width: `${Math.random() * 2 + 1}px`,
              height: `${Math.random() * 2 + 1}px`,
              animation: `twinkle ${Math.random() * 3 + 2}s ease-in-out infinite alternate`,
            }}
          ></div>
        ))}
      </div>
      
      {/* IÅŸÄ±k Ã§izgileri - Mobil uyumlu deÄŸiÅŸiklikler */}
      <div className="absolute top-10 right-1/4 w-[1px] h-20 sm:h-30 md:h-40 bg-gradient-to-b from-transparent via-[#F7E27C]/30 to-transparent transform -rotate-45"></div>
      <div className="absolute bottom-20 right-1/3 w-[1px] h-32 sm:h-40 md:h-60 bg-gradient-to-b from-transparent via-[#F7E27C]/20 to-transparent transform rotate-30"></div>
      <div className="absolute top-1/3 left-10 w-[1px] h-20 sm:h-24 md:h-32 bg-gradient-to-b from-transparent via-[#F7E27C]/30 to-transparent transform rotate-45"></div>

      {/* Ana iÃ§erik - Slider */}
      <div className="relative z-10 w-full h-full flex items-center justify-center px-4 py-8 sm:py-12 md:py-16 overflow-visible">
        {isLoading ? (
          // YÃ¼kleniyor durumu
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 md:h-16 md:w-16 border-t-2 border-b-2 border-[#F7E27C]"></div>
          </div>
        ) : error ? (
          // Hata durumu
          <div className="text-center text-white p-4">
            <p className="text-sm sm:text-base">{error}</p>
          </div>
        ) : !mediaList.length ? (
          // Medya listesi boÅŸ ise
          <div className="w-full h-full max-w-6xl flex flex-col items-center justify-center px-4 text-center">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gradient-gold mb-4 sm:mb-6">
              Live Music Venue
            </h1>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-white text-center max-w-3xl">
              MÃ¼zik ve sanatÄ±n buluÅŸma noktasÄ±na hoÅŸ geldiniz. 
              <br className="hidden sm:block" />
              <span className="text-gold-light">YaklaÅŸan etkinliklerimizi keÅŸfedin.</span>
            </p>
          </div>
        ) : (
          // Slider iÃ§eriÄŸi
          <div className="w-full h-full max-w-xs sm:max-w-md md:max-w-2xl lg:max-w-4xl xl:max-w-6xl relative overflow-visible">
            {/* Ã‡erÃ§evenin kÃ¶ÅŸe elementleri - Mobil uyumlu */}
            <div className="absolute -top-4 sm:-top-6 md:-top-8 -left-4 sm:-left-6 md:-left-8 w-[8%] sm:w-[9%] md:w-[10%] h-auto z-30 pointer-events-none">
              <img src="/frames/solust.png" alt="" className="w-full h-auto object-contain" />
            </div>
            <div className="absolute -top-4 sm:-top-6 md:-top-8 -right-4 sm:-right-6 md:-right-8 w-[8%] sm:w-[9%] md:w-[10%] h-auto z-30 pointer-events-none">
              <img src="/frames/sagust.png" alt="" className="w-full h-auto object-contain" />
            </div>
            <div className="absolute -bottom-4 sm:-bottom-6 md:-bottom-8 -left-4 sm:-left-6 md:-left-8 w-[8%] sm:w-[9%] md:w-[10%] h-auto z-30 pointer-events-none">
              <img src="/frames/solalt.png" alt="" className="w-full h-auto object-contain" />
            </div>
            <div className="absolute -bottom-4 sm:-bottom-6 md:-bottom-8 -right-4 sm:-right-6 md:-right-8 w-[8%] sm:w-[9%] md:w-[10%] h-auto z-30 pointer-events-none">
              <img src="/frames/sagalt.png" alt="" className="w-full h-auto object-contain" />
            </div>

            {Array.isArray(mediaList) && mediaList.map((media, index) => (
              <motion.div
                key={media.id}
                className="absolute inset-0 w-full h-full"
                initial={{ opacity: 0 }}
                animate={{ 
                  opacity: activeIndex === index ? 1 : 0,
                  zIndex: activeIndex === index ? 20 : 10
                }}
                transition={{ duration: 1 }}
              >
                {media.mediaSource.type === 'video' && media.mediaSource.src && (
                  <>
                    {/* MasaÃ¼stÃ¼ video */}
                    <div className="relative w-full h-full hidden sm:block" onClick={handleVideoClick} style={{cursor:'pointer'}}>
                      <video
                        ref={el => { videoRefs.current[index] = el; }}
                        src={fixImageUrl(media.mediaSource.src)}
                        autoPlay
                        muted={isMuted}
                        loop
                        playsInline
                        className="w-full h-full object-cover rounded-lg sm:rounded-xl shadow-lg sm:shadow-xl md:shadow-2xl shadow-black/30"
                        onPlay={() => setIsVideoPlaying(true)}
                        onPause={() => setIsVideoPlaying(false)}
                        onVolumeChange={e => setIsMuted(e.currentTarget.muted)}
                        onError={(e) => {
                          console.error('Video yÃ¼klenirken hata:', media.mediaSource.src);
                          e.currentTarget.style.display = 'none';
                          const container = e.currentTarget.parentElement;
                          if (container) {
                            const errorMsg = document.createElement('div');
                            errorMsg.className = 'absolute inset-0 flex items-center justify-center bg-black/70 text-white text-xs sm:text-sm hidden sm:flex';
                            errorMsg.innerHTML = 'Video yÃ¼klenemedi';
                            container.appendChild(errorMsg);
                          }
                        }}
                      />
                      {/* SaÄŸ alt kÃ¶ÅŸede ses aÃ§/kapat ikonu ve dikey slider */}
                      <div className="absolute bottom-4 right-4 z-50 flex flex-col items-center gap-2">
                        {/* Dikey ses slider'Ä± */}
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.01"
                          value={isMuted ? 0 : volume}
                          onChange={handleVolumeChange}
                          className="h-16 w-2 accent-gold rotate-180 cursor-pointer"
                          aria-label="Ses Seviyesi"
                          style={{writingMode:'vertical-lr', WebkitAppearance:'slider-vertical'}}
                        />
                        <button
                          onClick={e => { e.stopPropagation(); handleMuteToggle(); }}
                          className="bg-black/70 text-white p-3 rounded-full shadow-lg hover:bg-black/90 transition"
                          style={{ fontSize: 20 }}
                          aria-label={isMuted ? 'Sesi AÃ§' : 'Sesi Kapat'}
                        >
                          {isMuted ? (
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 9v6h4l5 5V4l-5 5H9z" />
                            </svg>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 01-3 3m0-6a3 3 0 013 3m-3 3v3m0-9V6m0 0a9 9 0 110 12" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>
                    {/* Mobil video */}
                    <div className="relative w-full h-full sm:hidden" onClick={handleVideoClick} style={{cursor:'pointer'}}>
                      <video
                        ref={el => { videoRefs.current[index] = el; }}
                        src={fixImageUrl(media.mobilMediaSource?.src || media.mediaSource.src)}
                        autoPlay
                        muted={isMuted}
                        loop
                        playsInline
                        className="w-full h-full object-cover rounded-lg shadow-lg shadow-black/30"
                        onPlay={() => setIsVideoPlaying(true)}
                        onPause={() => setIsVideoPlaying(false)}
                        onVolumeChange={e => setIsMuted(e.currentTarget.muted)}
                        onError={(e) => {
                          console.error('Mobil video yÃ¼klenirken hata:', media.mobilMediaSource?.src || media.mediaSource.src);
                          e.currentTarget.style.display = 'none';
                          const container = e.currentTarget.parentElement;
                          if (container) {
                            const errorMsg = document.createElement('div');
                            errorMsg.className = 'absolute inset-0 flex items-center justify-center bg-black/70 text-white text-xs sm:hidden';
                            errorMsg.innerHTML = 'Mobil video yÃ¼klenemedi';
                            container.appendChild(errorMsg);
                          }
                        }}
                      />
                      {/* SaÄŸ alt kÃ¶ÅŸede ses aÃ§/kapat ikonu ve dikey slider */}
                      <div className="absolute bottom-4 right-4 z-50 flex flex-col items-center gap-2">
                        {/* Dikey ses slider'Ä± */}
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.01"
                          value={isMuted ? 0 : volume}
                          onChange={handleVolumeChange}
                          className="h-16 w-2 accent-gold rotate-180 cursor-pointer"
                          aria-label="Ses Seviyesi"
                          style={{writingMode:'vertical-lr', WebkitAppearance:'slider-vertical'}}
                        />
                        <button
                          onClick={e => { e.stopPropagation(); handleMuteToggle(); }}
                          className="bg-black/70 text-white p-3 rounded-full shadow-lg hover:bg-black/90 transition"
                          style={{ fontSize: 20 }}
                          aria-label={isMuted ? 'Sesi AÃ§' : 'Sesi Kapat'}
                        >
                          {isMuted ? (
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 9v6h4l5 5V4l-5 5H9z" />
                            </svg>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 01-3 3m0-6a3 3 0 013 3m-3 3v3m0-9V6m0 0a9 9 0 110 12" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>
                  </>
                )}
                
                {media.mediaSource.type === 'image' && media.mediaSource.src && (
                  <>
                    {/* MasaÃ¼stÃ¼ gÃ¶rsel */}
                    <img 
                      src={fixImageUrl(media.mediaSource.src)}
                      alt={`Hero GÃ¶rsel ${index + 1}`} 
                      className="w-full h-full object-cover rounded-lg sm:rounded-xl shadow-lg sm:shadow-xl md:shadow-2xl shadow-black/30 hidden sm:block"
                      onError={(e) => {
                        console.error('GÃ¶rsel yÃ¼klenirken hata:', media.mediaSource.src);
                        e.currentTarget.src = '/images/placeholder.jpg';
                        e.currentTarget.classList.add('error-image');
                      }}
                      loading="eager"
                    />
                    
                    {/* Mobil gÃ¶rsel - varsa mobil kaynaÄŸÄ± yoksa masaÃ¼stÃ¼ kaynaÄŸÄ±nÄ± kullan */}
                    {media.mobilMediaSource && media.mobilMediaSource.src ? (
                      <img 
                        src={fixImageUrl(media.mobilMediaSource.src)}
                        alt={`Hero Mobil GÃ¶rsel ${index + 1}`} 
                        className="w-full h-full object-cover rounded-lg shadow-lg shadow-black/30 sm:hidden"
                        onError={(e) => {
                          console.error('Mobil gÃ¶rsel yÃ¼klenirken hata:', media.mobilMediaSource?.src);
                          e.currentTarget.src = '/images/placeholder.jpg';
                          e.currentTarget.classList.add('error-image');
                        }}
                        loading="eager"
                      />
                    ) : (
                      <img 
                        src={fixImageUrl(media.mediaSource.src)}
                        alt={`Hero GÃ¶rsel (Mobil) ${index + 1}`} 
                        className="w-full h-full object-cover rounded-lg shadow-lg shadow-black/30 sm:hidden"
                        onError={(e) => {
                          console.error('MasaÃ¼stÃ¼ gÃ¶rsel (mobil gÃ¶sterim) yÃ¼klenirken hata:', media.mediaSource.src);
                          e.currentTarget.src = '/images/placeholder.jpg';
                          e.currentTarget.classList.add('error-image');
                        }}
                        loading="eager"
                      />
                    )}
                  </>
                )}

                {/* Media baÅŸlÄ±k ve aÃ§Ä±klama - mobil uyumlu */}
                {(media.title || media.description) && (
                  <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 md:p-8 bg-gradient-to-t from-black/80 to-transparent z-20 rounded-b-lg sm:rounded-b-xl">
                    {media.title && (
                      <h2 className="text-xl sm:text-2xl md:text-3xl text-white font-bold mb-1 sm:mb-2">{media.title}</h2>
                    )}
                    {media.description && (
                      <p className="text-sm sm:text-base md:text-lg text-white/90">{media.description}</p>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
            
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#001F3A] via-transparent to-transparent rounded-lg sm:rounded-xl"></div>
            
            {/* Dots navigasyon (Ã§oklu slide varsa gÃ¶ster) */}
            {Array.isArray(mediaList) && mediaList.length > 1 && (
              <div className="absolute bottom-4 sm:bottom-8 md:bottom-12 left-1/2 transform -translate-x-1/2 flex space-x-1 sm:space-x-2 z-30">
                {mediaList.map((_, index) => (
                  <button
                    key={index}
                    className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-all duration-300 ${
                      activeIndex === index 
                        ? 'bg-[#F7E27C] w-4 sm:w-6' 
                        : 'bg-white/50 hover:bg-white/80'
                    }`}
                    onClick={() => handleDotClick(index)}
                    aria-label={`Slide ${index + 1}`}
                  />
                ))}
              </div>
            )}
            
            {/* Slider geÃ§iÅŸ butonlarÄ± - MasaÃ¼stÃ¼nde yanlarda, Mobilde altta */}
            {Array.isArray(mediaList) && mediaList.length > 1 && (
              <>
                {/* Mobil versiyon iÃ§in alttaki butonlar (sm: ekran boyutundan kÃ¼Ã§Ã¼k ekranlarda gÃ¶sterilir) */}
                <div className="absolute bottom-20 left-0 right-0 flex justify-center items-center space-x-8 z-40 sm:hidden">
                  <button 
                    className="transition-all hover:scale-110 bg-black/30 rounded-full p-3 touch-manipulation"
                    onClick={() => setActiveIndex((activeIndex - 1 + mediaList.length) % mediaList.length)}
                    aria-label="Ã–nceki"
                  >
                    <img src="/frames/geri.png" alt="Ã–nceki" className="w-8 h-auto" />
                  </button>
                  <button 
                    className="transition-all hover:scale-110 bg-black/30 rounded-full p-3 touch-manipulation"
                    onClick={() => setActiveIndex((activeIndex + 1) % mediaList.length)}
                    aria-label="Sonraki"
                  >
                    <img src="/frames/ileri.png" alt="Sonraki" className="w-8 h-auto" />
                  </button>
                </div>

                {/* MasaÃ¼stÃ¼ versiyon iÃ§in yandaki butonlar (sm: ve Ã¼zeri ekranlarda gÃ¶sterilir) */}
                <button 
                  className="absolute left-2 sm:left-4 md:left-[-40px] lg:left-[-80px] top-1/2 transform -translate-y-1/2 z-50 transition-all hover:scale-110 bg-black/20 rounded-full p-2 hidden sm:block"
                  onClick={() => setActiveIndex((activeIndex - 1 + mediaList.length) % mediaList.length)}
                  aria-label="Ã–nceki"
                >
                  <img src="/frames/geri.png" alt="Ã–nceki" className="w-6 h-auto sm:w-8 md:w-12 lg:w-16" />
                </button>
                <button 
                  className="absolute right-2 sm:right-4 md:right-[-40px] lg:right-[-80px] top-1/2 transform -translate-y-1/2 z-50 transition-all hover:scale-110 bg-black/20 rounded-full p-2 hidden sm:block"
                  onClick={() => setActiveIndex((activeIndex + 1) % mediaList.length)}
                  aria-label="Sonraki"
                >
                  <img src="/frames/ileri.png" alt="Sonraki" className="w-6 h-auto sm:w-8 md:w-12 lg:w-16" />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes twinkle {
          0% { opacity: 0.2; }
          100% { opacity: 1; }
        }
        
        @media (max-width: 640px) {
          #home {
            min-height: 500px;
          }
        }
      `}} />
    </section>
  );
};

export default Hero; 
