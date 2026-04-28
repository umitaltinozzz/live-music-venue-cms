import React from 'react';
import Logo from '../ui/Logo';

interface FooterProps {
  description?: string;
  navLinks?: { 
    label: string; 
    href: string;
  }[];
  contactInfo?: {
    address: string;
    email: string;
    phone: string;
    secondPhone?: string;
    workHours: string;
  };
  socialLinks?: {
    instagram?: string;
    facebook?: string;
    tiktok?: string;
  };
}

const defaultNavLinks = [
  { label: 'Ana Sayfa', href: '/' },
  { label: 'Etkinlikler', href: '/events' },
  { label: 'SanatÃ§Ä±lar', href: '/artists' },
  { label: 'HakkÄ±mÄ±zda', href: '#about' },
  { label: 'Ä°letiÅŸim', href: '#contact' },
];

const Footer: React.FC<FooterProps> = ({
  description = 'Live Music Venue geÃ§miÅŸin Ä±ÅŸÄ±ÄŸÄ±nda bugÃ¼nÃ¼n ritminde',
  navLinks = defaultNavLinks,
  contactInfo = {
    address: "Yenibosna Merkez, Ali Duran Sk. No:6, 34100 BahÃ§elievler/Ä°stanbul",
    email: "info@venue.example",
    phone: "0532 206 42 75",
    secondPhone: "0532 206 63 75",
    workHours: "7/24"
  },
  socialLinks = {
    instagram: "https://www.instagram.com/venue.example/",
    facebook: "https://www.facebook.com/people/Live Music Venue/61575289627766/?mibextid=wwXIfr&rdid=cLiqHts3w0scODLs&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F16AJnZRtPT%2F%3Fmibextid%3DwwXIfr",
    tiktok: "https://www.tiktok.com/@venue.example?_t=ZS-8vvCUhh8Vro&_r=1"
  }
}) => {
  return (
    <footer className="bg-primary/80 pt-8 sm:pt-10 md:pt-12 pb-4 sm:pb-6">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 pb-6 sm:pb-8">
          {/* Logo & Description */}
          <div className="text-center sm:text-left">
            <div className="h-20 sm:h-24 flex items-start justify-center sm:justify-start overflow-visible mb-3 sm:mb-4">
              <Logo size="sm" variant="default" className="transform-none sm:scale-90 md:scale-100" />
            </div>
            <p className="text-sm sm:text-base text-gray-300 mb-3 sm:mb-4 max-w-xs mx-auto sm:mx-0">{description}</p>
            
            {/* Sosyal Medya Ä°konlarÄ± */}
            <div className="flex space-x-4 mt-4 sm:mt-6 justify-center sm:justify-start">
              {socialLinks.instagram && (
                <a 
                  href={socialLinks.instagram} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-[#F58529]/10 via-[#DD2A7B]/10 to-[#8134AF]/10 flex items-center justify-center text-white hover:from-[#F58529]/20 hover:via-[#DD2A7B]/20 hover:to-[#8134AF]/20 transition-all duration-300 touch-manipulation"
                  aria-label="Instagram"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="url(#instagram-gradient)" viewBox="0 0 24 24">
                    <defs>
                      <linearGradient id="instagram-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#F58529" />
                        <stop offset="50%" stopColor="#DD2A7B" />
                        <stop offset="100%" stopColor="#8134AF" />
                      </linearGradient>
                    </defs>
                    <path d="M12 2c-2.716 0-3.056.012-4.123.06-1.064.049-1.791.218-2.427.465a4.901 4.901 0 0 0-1.772 1.153A4.902 4.902 0 0 0 2.525 5.45c-.247.636-.416 1.363-.465 2.427C2.012 8.944 2 9.284 2 12s.012 3.056.06 4.123c.049 1.064.218 1.791.465 2.427a4.902 4.902 0 0 0 1.153 1.772 4.902 4.902 0 0 0 1.772 1.153c.636.247 1.363.416 2.427.465 1.067.048 1.407.06 4.123.06s3.056-.012 4.123-.06c1.064-.049 1.791-.218 2.427-.465a4.902 4.902 0 0 0 1.772-1.153 4.902 4.902 0 0 0 1.153-1.772c.247-.636.416-1.363.465-2.427.048-1.067.06-1.407.06-4.123s-.012-3.056-.06-4.123c-.049-1.064-.218-1.791-.465-2.427a4.902 4.902 0 0 0-1.153-1.772 4.901 4.901 0 0 0-1.772-1.153c-.636-.247-1.363-.416-2.427-.465C15.056 2.012 14.716 2 12 2zm0 1.802c2.67 0 2.986.01 4.04.058.976.045 1.505.207 1.858.344.466.182.8.399 1.15.748.35.35.566.684.748 1.15.136.353.3.882.344 1.857.048 1.055.058 1.37.058 4.041 0 2.67-.01 2.986-.058 4.04-.045.976-.208 1.505-.344 1.858-.182.466-.399.8-.748 1.15-.35.35-.684.566-1.15.748-.353.136-.882.3-1.857.344-1.054.048-1.37.058-4.041.058-2.67 0-2.987-.01-4.04-.058-.976-.045-1.505-.208-1.858-.344a3.097 3.097 0 0 1-1.15-.748 3.098 3.098 0 0 1-.748-1.15c-.137-.353-.3-.882-.344-1.857-.048-1.055-.058-1.37-.058-4.041 0-2.67.01-2.986.058-4.04.045-.976.207-1.505.344-1.858.182-.466.399-.8.748-1.15.35-.35.684-.566 1.15-.748.353-.137.882-.3 1.857-.344 1.055-.048 1.37-.058 4.041-.058z M12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm0-1.802a2.198 2.198 0 1 0 0-4.396 2.198 2.198 0 0 0 0 4.396zm4.3-7.4a1 1 0 1 1 0-2 1 1 0 0 1 0 2z" />
                  </svg>
                </a>
              )}
              
              {socialLinks.facebook && (
                <a 
                  href={socialLinks.facebook} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-[#1877F2]/10 to-[#1877F2]/10 flex items-center justify-center text-white hover:from-[#1877F2]/20 hover:to-[#1877F2]/20 transition-all duration-300 touch-manipulation"
                  aria-label="Facebook"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="#1877F2" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
              )}
              
              {socialLinks.tiktok && (
                <a 
                  href={socialLinks.tiktok} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-[#000000]/10 to-[#25F4EE]/10 flex items-center justify-center text-white hover:from-[#000000]/20 hover:to-[#25F4EE]/20 transition-all duration-300 touch-manipulation"
                  aria-label="TikTok"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 24 24">
                    <defs>
                      <linearGradient id="tiktok-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#25F4EE" />
                        <stop offset="100%" stopColor="#FE2C55" />
                      </linearGradient>
                    </defs>
                    <path fill="url(#tiktok-gradient)" d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                  </svg>
                </a>
              )}
            </div>
          </div>

          {/* Navigation Links */}
          <div className="text-center sm:text-left mt-6 sm:mt-0">
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 gradient-text">HÄ±zlÄ± EriÅŸim</h3>
            <ul className="space-y-1.5 sm:space-y-2">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a 
                    href={link.href} 
                    className="text-sm sm:text-base text-gray-300 hover:text-accent transition-colors touch-manipulation inline-block py-1"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="text-center sm:text-left mt-6 lg:mt-0">
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 gradient-text">Ä°letiÅŸim</h3>
            <ul className="space-y-1.5 sm:space-y-2 text-gray-300 text-sm sm:text-base">
              {contactInfo.address && (
                <li className="flex items-start justify-center sm:justify-start">
                  <span className="mr-2 flex-shrink-0">ğŸ“</span>
                  <address className="not-italic">{contactInfo.address}</address>
                </li>
              )}
              {contactInfo.email && (
                <li className="flex items-start justify-center sm:justify-start">
                  <span className="mr-2 flex-shrink-0">âœ‰ï¸</span>
                  <a href={`mailto:${contactInfo.email}`} className="hover:text-accent transition-colors touch-manipulation">
                    {contactInfo.email}
                  </a>
                </li>
              )}
              {contactInfo.phone && (
                <li className="flex items-start justify-center sm:justify-start">
                  <span className="mr-2 flex-shrink-0">ğŸ“</span>
                  <a href={`tel:${contactInfo.phone}`} className="hover:text-accent transition-colors touch-manipulation">
                    {contactInfo.phone}
                  </a>
                </li>
              )}
              {contactInfo.secondPhone && (
                <li className="flex items-start justify-center sm:justify-start">
                  <span className="mr-2 flex-shrink-0">ğŸ“</span>
                  <a href={`tel:${contactInfo.secondPhone}`} className="hover:text-accent transition-colors touch-manipulation">
                    {contactInfo.secondPhone}
                  </a>
                </li>
              )}
              {contactInfo.workHours && (
                <li className="flex items-start justify-center sm:justify-start">
                  <span className="mr-2 flex-shrink-0">ğŸ•’</span>
                  <span>{contactInfo.workHours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-4 sm:pt-6 border-t border-gray-700/50 text-center text-xs sm:text-sm text-gray-500">
          <p>Â© 2025 Live Music Venue. TÃ¼m haklarÄ± saklÄ±dÄ±r. Mutfak YazÄ±lÄ±m tarafÄ±ndan geliÅŸtirildi.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer; 
