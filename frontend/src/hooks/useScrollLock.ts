import { useEffect, useCallback, useRef } from 'react';

/**
 * Sayfa scroll'unu kilitleyen ve menÃ¼ kapandÄ±ÄŸÄ±nda aynÄ± pozisyona geri getiren hook
 * @returns {Function} - Kilit fonksiyonu
 */
const useScrollLock = () => {
  // SayfanÄ±n orijinal scroll pozisyonunu saklamak iÃ§in bir ref
  const scrollPositionRef = useRef(0);
  // Body stillerinin orijinal deÄŸerlerini saklamak iÃ§in ref
  const originalStylesRef = useRef<Record<string, string>>({});

  /**
   * Scroll'u kilitler
   */
  const lockScroll = useCallback(() => {
    // Åu anki scroll pozisyonunu kaydet
    scrollPositionRef.current = window.scrollY;
    
    // Body'nin orijinal stillerini kaydet (daha sonra geri yÃ¼klemek iÃ§in)
    const originalStyles = {
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      overflow: document.body.style.overflow,
      width: document.body.style.width,
      height: document.body.style.height,
    };
    originalStylesRef.current = originalStyles;
    
    // Body'yi sabitle ve scroll'u gizle
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollPositionRef.current}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.overflow = 'hidden';
    document.body.style.width = '100%';
    document.body.style.height = '100%'; // iOS'ta daha iyi uyumluluk iÃ§in
  }, []);
  
  /**
   * Scroll kilidini aÃ§ar ve sayfa pozisyonunu geri yÃ¼kler
   */
  const unlockScroll = useCallback(() => {
    // Body stillerini geri yÃ¼kle
    document.body.style.position = originalStylesRef.current.position || '';
    document.body.style.top = originalStylesRef.current.top || '';
    document.body.style.left = originalStylesRef.current.left || '';
    document.body.style.right = originalStylesRef.current.right || '';
    document.body.style.overflow = originalStylesRef.current.overflow || '';
    document.body.style.width = originalStylesRef.current.width || '';
    document.body.style.height = originalStylesRef.current.height || '';
    
    // SayfayÄ± eski scroll pozisyonuna getir
    window.scrollTo(0, scrollPositionRef.current);
  }, []);
  
  // Component unmount olduÄŸunda scroll kilidini aÃ§
  useEffect(() => {
    return () => {
      unlockScroll();
    };
  }, [unlockScroll]);
  
  return { lockScroll, unlockScroll };
};

export default useScrollLock; 
