import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../ui/Button';
import Logo from '../ui/Logo';
import { Modal } from '../ui';
import useScrollLock from '../../hooks/useScrollLock';

interface NavbarProps {
  navLinks?: { 
    label: string; 
    href: string;
  }[];
}

const defaultNavLinks = [
  { label: 'Ana Sayfa', href: '/' },
  { label: 'Etkinlikler', href: '/events' },
  { label: 'SanatÃ§Ä±lar', href: '/#artists' },
  { label: 'HakkÄ±mÄ±zda', href: '/about' },
  { label: 'Ä°letiÅŸim', href: '/contact' },
];

const Navbar: React.FC<NavbarProps> = ({
  navLinks = defaultNavLinks,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { lockScroll, unlockScroll } = useScrollLock();
  
  // Bilet satÄ±ÅŸ URL'i
  const ticketUrl = 'https://www.biletix.com/mekan/YJ/TURKIYE/tr';
  
  // Scroll edildiÄŸinde arkaplana blur efekti ekleme
  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 10;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [scrolled]);
  
  // MenÃ¼ aÃ§Ä±ldÄ±ÄŸÄ±nda scroll kilidini etkinleÅŸtir
  useEffect(() => {
    if (isOpen) {
      lockScroll();
    } else {
      unlockScroll();
    }
  }, [isOpen, lockScroll, unlockScroll]);
  
  // Bilet satÄ±ÅŸ modalÄ±nÄ± gÃ¶ster
  const handleTicketButtonClick = () => {
    setIsModalOpen(true);
  };
  
  // Bilet satÄ±ÅŸ sayfasÄ±na yÃ¶nlendir
  const handleConfirmNavigation = () => {
    window.open(ticketUrl, '_blank');
    setIsModalOpen(false);
  };
  
  return (
    <motion.nav 
      className={`fixed top-0 left-0 right-0 z-50 h-[80px] sm:h-[90px] md:h-[104px] flex items-center transition-all duration-300 ${
        scrolled ? 'bg-primary/80 backdrop-blur-md shadow-lg' : 'bg-transparent'
      }`}
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <div className="flex items-center mt-1">
            <Logo />
          </div>
          
          {/* Mobil MenÃ¼ butonu */}
          <div className="md:hidden z-50 relative">
            <button 
              className="text-white z-50 relative p-2 rounded-md hover:bg-primary/30 transition-colors"
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? 'MenÃ¼yÃ¼ kapat' : 'MenÃ¼yÃ¼ aÃ§'}
            >
              <svg 
                className="w-6 h-6" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                {isOpen ? (
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M6 18L18 6M6 6l12 12" 
                  />
                ) : (
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M4 6h16M4 12h16M4 18h16" 
                  />
                )}
              </svg>
            </button>
          </div>
          
          {/* MasaÃ¼stÃ¼ Navigasyon */}
          <div className="hidden md:flex lg:space-x-10 md:space-x-8 items-center">
            {navLinks.map((link, index) => (
              <motion.a
                key={index}
                href={link.href}
                className="text-white relative group font-medium text-sm md:text-base lg:text-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                {link.label}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-accent group-hover:w-full transition-all duration-300"></span>
              </motion.a>
            ))}
            
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <Button 
                variant="baroque"
                className="shadow-md ml-4"
                onClick={handleTicketButtonClick}
              >
                Bilet Al
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
      
      {/* Mobil menÃ¼ */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            className="fixed top-0 left-0 right-0 bottom-0 md:hidden bg-primary/95 backdrop-blur-md z-40 overflow-y-auto"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex flex-col justify-center min-h-screen px-6 pt-20 pb-16 max-w-sm mx-auto">
              <div className="flex flex-col space-y-6">
                {navLinks.map((link, index) => (
                  <motion.a
                    key={index}
                    href={link.href}
                    className="text-white py-3 border-b border-white/10 text-xl text-center font-medium"
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -50, opacity: 0 }}
                    transition={{ 
                      delay: index * 0.1,
                      duration: 0.3,
                      ease: "easeInOut"
                    }}
                    onClick={() => setIsOpen(false)}
                  >
                    {link.label}
                  </motion.a>
                ))}
                
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ 
                    delay: navLinks.length * 0.1,
                    duration:.3
                  }}
                  className="mt-6 px-6 sm:px-10"
                >
                  <Button 
                    variant="baroque"
                    className="w-full py-3 text-lg"
                    onClick={handleTicketButtonClick}
                  >
                    Bilet Al
                  </Button>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Bilet satÄ±ÅŸ uyarÄ± modalÄ± */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="DÄ±ÅŸ BaÄŸlantÄ± UyarÄ±sÄ±"
        message="DÄ±ÅŸ bir baÄŸlantÄ±ya yÃ¶nlendiriliyorsunuz: biletix.com. Devam etmek istiyor musunuz?"
        cancelText="Ä°ptal" 
        confirmText="Devam Et"
        onConfirm={handleConfirmNavigation}
      />
    </motion.nav>
  );
};

export default Navbar; 
