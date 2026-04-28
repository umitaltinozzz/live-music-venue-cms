import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Logo from "../ui/Logo";

interface PreloaderProps {
  delay?: number;
  message?: string;
}

const Preloader = ({
  delay = 800, // 0.8 saniye gÃ¶sterim sÃ¼resi
  message = "YÃ¼kleniyor...",
}: PreloaderProps) => {
  const [loading, setLoading] = useState(true);
  const [alreadyVisited, setAlreadyVisited] = useState(false);
  
  useEffect(() => {
    // LocalStorage kontrolÃ¼ - daha Ã¶nce siteyi ziyaret etmiÅŸ mi?
    const hasVisited = localStorage.getItem("venue_cms_visited");
    
    if (hasVisited === "true") {
      setAlreadyVisited(true);
      setLoading(false); // Daha Ã¶nce ziyaret edilmiÅŸse direkt geÃ§
      return;
    }

    // Minimum gÃ¶sterim sÃ¼resi
    const timer = setTimeout(() => {
      setLoading(false);
      // Ä°lk ziyaret kaydÄ±nÄ± oluÅŸtur
      localStorage.setItem("venue_cms_visited", "true");
      // SayfayÄ± en Ã¼ste kaydÄ±r
      window.scrollTo(0, 0);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay]);

  // Sayfa ilk yÃ¼klendiÄŸinde en Ã¼ste kaydÄ±r
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Sayfalar arasÄ± geÃ§iÅŸleri tespit etmek iÃ§in bir deÄŸiÅŸken ve olay dinleyicisi
  useEffect(() => {
    // Sayfa geÃ§iÅŸlerinde ve baÄŸlantÄ± tÄ±klamalarÄ±nda localStorage'a bir iÅŸaret koy
    const handleLinkClick = () => {
      localStorage.setItem("venue_cms_internal_navigation", "true");
    };

    // TÃ¼m baÄŸlantÄ±lara tÄ±klama olayÄ± ekle
    document.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', handleLinkClick);
    });

    // Sayfadan ayrÄ±lÄ±rken localStorage kontrolÃ¼ yap
    window.addEventListener('beforeunload', () => {
      // Ä°Ã§ gezinme olmamÄ±ÅŸsa preloader gÃ¶sterilecek ÅŸekilde iÅŸareti temizle
      if (!localStorage.getItem("venue_cms_internal_navigation")) {
        localStorage.removeItem("venue_cms_visited");
      }
    });

    // Sayfa yÃ¼klendiÄŸinde, iÃ§ gezinme kontrolÃ¼
    if (localStorage.getItem("venue_cms_internal_navigation")) {
      // Sayfa iÃ§i gezinme yapÄ±lmÄ±ÅŸsa preloader'Ä± atlat
      setAlreadyVisited(true);
      setLoading(false);
      // Ä°ÅŸareti temizle
      localStorage.removeItem("venue_cms_internal_navigation");
    }

    return () => {
      // Event listener'larÄ± temizle
      document.querySelectorAll('a').forEach(link => {
        link.removeEventListener('click', handleLinkClick);
      });
    };
  }, []);

  // EÄŸer daha Ã¶nce ziyaret edilmiÅŸse direk geÃ§
  if (alreadyVisited) {
    return null;
  }

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#001F3A] via-[#002F5D] to-black z-[9999]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex flex-col items-center justify-center">
            {/* Logo Animasyonu */}
            <motion.div 
              className="w-48 h-48 relative drop-shadow-[0_0_25px_#F7E27C]"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              {/* Logo bileÅŸenine altÄ±n renk ekle */}
              <div className="text-[#F7E27C] flex justify-center">
                <Logo size="lg" variant="light" />
              </div>
            </motion.div>
            
            {/* YÃ¼kleniyor YazÄ±sÄ± Animasyonu */}
            <motion.p
              className="text-[#F7E27C] text-xl font-medium mt-4 text-center self-center"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >
              {message}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Preloader; 
