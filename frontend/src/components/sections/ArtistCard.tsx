import React, { memo } from 'react';
import { Artist } from './Artists';

interface ArtistCardProps {
  artist: Artist;
  isMobile?: boolean;
  isSmallMobile?: boolean;
  isHighlighted?: boolean;
}

// KartlarÄ±n boyutlarÄ±nÄ± belirleyen stiller
const cardStyles = {
  desktop: {
    width: '120px',
    height: '320px',
    borderRadius: '24px'
  },
  mobile: {
    width: '90px',
    height: '240px',
    borderRadius: '24px'
  },
  smallMobile: {
    width: '70px',
    height: '200px',
    borderRadius: '18px'
  },
  highlight: {
    width: '180px',
    height: '350px',
    borderRadius: '20px'
  },
  highlightMobile: {
    width: '130px',
    height: '280px',
    borderRadius: '20px'
  },
  highlightSmallMobile: {
    width: '85px',
    height: '220px',
    borderRadius: '16px'
  }
};

// Tekil sanatÃ§Ä± kartÄ± bileÅŸeni - mÃ¼mkÃ¼n olduÄŸunca basit ve hafif
const ArtistCard: React.FC<ArtistCardProps> = ({ 
  artist, 
  isMobile = false, 
  isSmallMobile = false, 
  isHighlighted = false 
}) => {
  // Cihaz tipine gÃ¶re kart boyutlarÄ±nÄ± belirle
  let style;
  
  if (isHighlighted) {
    if (isSmallMobile) {
      style = cardStyles.highlightSmallMobile;
    } else if (isMobile) {
      style = cardStyles.highlightMobile;
    } else {
      style = cardStyles.highlight;
    }
  } else {
    if (isSmallMobile) {
      style = cardStyles.smallMobile;
    } else if (isMobile) {
      style = cardStyles.mobile;
    } else {
      style = cardStyles.desktop;
    }
  }

  // Performans iÃ§in fallback avatar render fonksiyonu
  const renderFallbackAvatar = () => (
    <div className="avatar-fallback flex items-center justify-center w-full h-full bg-[#002F5D]">
      <span className={`font-bold text-[#F7E27C] ${isSmallMobile ? 'text-2xl' : isMobile ? 'text-3xl' : 'text-4xl'}`}>
        {artist.name.charAt(0) || 'A'}
      </span>
    </div>
  );

  return (
    <div
      className="artist-card group relative overflow-hidden shadow-md oval-highlight flex flex-col justify-end items-center transition-all duration-300 z-10 hover:z-50 hover:scale-110"
      style={{
        width: style.width,
        height: style.height,
        borderRadius: style.borderRadius,
      }}
    >
      {/* Arkaplan gÃ¶rseli */}
      {artist.image ? (
        <img
          src={artist.image}
          alt={`SanatÃ§Ä±: ${artist.name}`}
          className="absolute inset-0 w-full h-full object-cover object-center"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            e.currentTarget.parentElement?.classList.add('avatar-fallback');
            // innerHTML yerine daha performanslÄ± yÃ¶ntem (sadece bir eleman ekleniyor)
            if (e.currentTarget.parentElement) {
              const fallbackDiv = document.createElement('div');
              fallbackDiv.className = "flex items-center justify-center w-full h-full bg-[#002F5D]";
              
              const initialSpan = document.createElement('span');
              initialSpan.className = `font-bold text-[#F7E27C] ${isSmallMobile ? 'text-2xl' : isMobile ? 'text-3xl' : 'text-4xl'}`;
              initialSpan.textContent = artist.name.charAt(0) || 'A';
              
              fallbackDiv.appendChild(initialSpan);
              e.currentTarget.parentElement.appendChild(fallbackDiv);
            }
          }}
        />
      ) : renderFallbackAvatar()}

      {/* Gradient overlay - lacivert gradient (daha dÃ¼ÅŸÃ¼k opaklÄ±k) */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#001F3A]/70 via-[#002F5D]/40 to-transparent opacity-60"></div>
      
      {/* Dikey isim (hover olmadÄ±ÄŸÄ±nda gÃ¶rÃ¼nÃ¼r) */}
      <h3 className={`absolute left-2 bottom-[20%] ${isSmallMobile ? 'text-[14px]' : isMobile ? 'text-[16px]' : 'text-[18px]'} text-[#F7E27C] font-bold [writing-mode:vertical-rl] rotate-180 z-20 group-hover:opacity-0 transition-opacity duration-300 drop-shadow-[0_0_4px_rgba(0,0,0,0.8)] tracking-wide`}>
        {artist.name}
      </h3>
      
      {/* Yatay isim (hover durumunda gÃ¶rÃ¼nÃ¼r) */}
      <div className={`absolute ${isSmallMobile ? 'bottom-2 px-2 py-1 max-w-[90%]' : isMobile ? 'bottom-3 px-3 py-1 max-w-[90%]' : 'bottom-3 px-4 py-2 max-w-[95%]'} left-1/2 -translate-x-1/2 bg-[#001F3A]/90 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 transform z-30 border border-[#F7E27C]/40`}>
        <span className={`text-[#F7E27C] font-bold ${isSmallMobile ? 'text-[12px]' : isMobile ? 'text-[14px]' : 'text-[18px]'} whitespace-nowrap text-center block overflow-hidden text-ellipsis`} style={{maxWidth: isSmallMobile ? '65px' : isMobile ? '85px' : '170px'}}>
          {artist.name}
        </span>
      </div>
    </div>
  );
};

// memo ile sararak gereksiz yeniden render'larÄ± engelliyoruz
export default memo(ArtistCard); 
