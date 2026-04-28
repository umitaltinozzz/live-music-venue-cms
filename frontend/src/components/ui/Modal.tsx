import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message: string;
  cancelText?: string;
  confirmText?: string;
  onConfirm: () => void;
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title = "UyarÄ±",
  message,
  cancelText = "Ä°ptal",
  confirmText = "Devam Et",
  onConfirm,
}) => {
  // Modal aÃ§Ä±ldÄ±ÄŸÄ±nda sayfanÄ±n kaydÄ±rÄ±lmasÄ±nÄ± engelle
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4"
          // Modal dÄ±ÅŸÄ±na tÄ±klanmayÄ± engelle
          onClick={(e) => e.stopPropagation()}
        >
          <motion.div
            className="bg-gradient-to-b from-[#002F5D] to-[#001A33] rounded-lg max-w-md w-full overflow-hidden shadow-[0_0_30px_rgba(0,0,0,0.7)] relative"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            {/* Dekoratif kÃ¶ÅŸe unsurlarÄ± */}
            <div className="absolute top-0 left-0 w-[40px] h-[40px] border-t-2 border-l-2 border-[#F7E27C]/60 rounded-tl-lg"></div>
            <div className="absolute top-0 right-0 w-[40px] h-[40px] border-t-2 border-r-2 border-[#F7E27C]/60 rounded-tr-lg"></div>
            <div className="absolute bottom-0 left-0 w-[40px] h-[40px] border-b-2 border-l-2 border-[#F7E27C]/60 rounded-bl-lg"></div>
            <div className="absolute bottom-0 right-0 w-[40px] h-[40px] border-b-2 border-r-2 border-[#F7E27C]/60 rounded-br-lg"></div>
            
            {/* BaÅŸlÄ±k kÄ±smÄ± */}
            <div className="p-6 pb-0">
              <motion.h3 
                className="text-2xl font-serif font-bold mb-4 bg-gradient-to-r from-[#F7E27C] to-[#A97142] text-transparent bg-clip-text"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                {title}
              </motion.h3>
              
              {/* Dekoratif Ã§izgi */}
              <motion.div 
                className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#F7E27C]/60 to-transparent mb-4"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: "100%", opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.8 }}
              />
              
              <motion.p 
                className="text-white/90 mb-6 leading-relaxed"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                {message}
              </motion.p>
            </div>
            
            {/* Butonlar */}
            <div className="p-6 pt-0">
              <div className="flex justify-end space-x-4">
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button 
                    variant="outline" 
                    onClick={onClose}
                    className="border-[#F7E27C]/30 text-[#F7E27C]/90 hover:border-[#F7E27C]/70 transition-all duration-300"
                  >
                    {cancelText}
                  </Button>
                </motion.div>
                
                <motion.div
                  whileHover={{ scale: 1.03, boxShadow: "0 0 15px rgba(247, 226, 124, 0.3)" }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button 
                    onClick={onConfirm}
                    className="bg-gradient-to-r from-[#F7E27C] to-[#A97142] text-[#001A33] font-medium hover:from-[#F7E27C] hover:to-[#D4A76A] transition-all duration-300"
                  >
                    {confirmText}
                  </Button>
                </motion.div>
              </div>
            </div>
            
            {/* Dekoratif gÃ¶lge efektleri */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-[#F7E27C]/5 blur-3xl rounded-full -translate-y-1/2 translate-x-1/4"></div>
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-[#F7E27C]/5 blur-3xl rounded-full translate-y-1/2 -translate-x-1/4"></div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Modal; 
