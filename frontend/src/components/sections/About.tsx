import React from 'react';
import { motion } from 'framer-motion';
import Button from '../ui/Button';

interface AboutProps {
  title?: string;
  description?: string;
  image?: string;
}

const About: React.FC<AboutProps> = ({
  title = 'Benzersiz MÃ¼zik Deneyimi',
  description = `Live Music Venue â€” Ä°stanbul gecelerine zarafeti, mÃ¼ziÄŸi ve eÅŸsiz anÄ±larÄ± yeniden armaÄŸan eden yeni nesil gazino deneyimi.

  IÅŸÄ±klar altÄ±nda yÄ±ldÄ±zlar gibi parlayan sahnesi, nefes kesen canlÄ± performanslarÄ± ve Ã¶zenle hazÄ±rlanan lezzetleriyle Live Music Venue, her geceyi bir kutlamaya dÃ¶nÃ¼ÅŸtÃ¼rÃ¼yor.
  
  Gelenekten aldÄ±ÄŸÄ± ilhamÄ±, modern dokunuÅŸlarla yeniden yazan Live Music Venue'da, her nota bir hatÄ±ra, her an bir efsane!`,
  image = '/image.png',
}) => {
  // Animasyon varyantlarÄ±
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { x: -50, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 80, damping: 15 },
    },
  };

  const imageVariants = {
    hidden: { x: 50, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 50, damping: 20, delay: 0.2 },
    },
  };

  const paragraphs = description.split('\n\n');

  return (
    <section id="about" className="min-h-[400px] sm:min-h-[500px] md:min-h-[70vh] py-10 sm:py-12 md:py-16 relative overflow-hidden bg-[#002F5D]">
      {/* Dekoratif arka plan unsurlarÄ± */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute left-0 right-0 h-full" style={{ backgroundImage: 'linear-gradient(90deg, #003366 1px, transparent 1px)', backgroundSize: '30px 100%' }}></div>
        <div className="absolute top-0 bottom-0 w-full" style={{ backgroundImage: 'linear-gradient(0deg, #003366 1px, transparent 1px)', backgroundSize: '100% 30px' }}></div>
      </div>
      
      {/* Sol Ã¼st kÃ¶ÅŸe dekoratif unsur */}
      <div className="absolute top-0 left-0 w-32 sm:w-48 md:w-64 h-32 sm:h-48 md:h-64 bg-gradient-to-br from-[#003366] to-transparent opacity-50 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
      
      {/* SaÄŸ alt kÃ¶ÅŸe dekoratif unsur */}
      <div className="absolute bottom-0 right-0 w-48 sm:w-64 md:w-96 h-48 sm:h-64 md:h-96 bg-gradient-to-tl from-[#003366] to-transparent opacity-40 rounded-full blur-3xl translate-x-1/3 translate-y-1/3"></div>

      <div className="container mx-auto px-4 sm:px-6 relative z-10 h-full flex items-center">
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 gap-8 md:gap-12 items-center"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          {/* Metin iÃ§eriÄŸi - hep solda kalacak */}
          <motion.div variants={containerVariants}>
            <motion.h2 variants={itemVariants} className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-6 font-serif bg-gradient-to-r from-[#A97142] to-[#F7E27C] text-transparent bg-clip-text drop-shadow-sm inline-block">
              {title}
            </motion.h2>
            
            <div className="space-y-3 sm:space-y-4">
              {paragraphs.map((paragraph, index) => (
                <motion.p 
                  key={index}
                  variants={itemVariants}
                  className="text-sm sm:text-base md:text-lg text-white/90 leading-relaxed"
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>

            <motion.div
              variants={itemVariants}
              className="mt-6 sm:mt-8 text-center sm:text-left"
            >
              <motion.div
                whileHover={{ scale: 1.05, boxShadow: "0 0 15px rgba(247, 226, 124, 0.5)" }}
                whileTap={{ scale: 0.95 }}
                className="inline-block"
              >
                <Button 
                  variant="baroque"
                  className="min-w-[140px] sm:min-w-[180px]"
                  onClick={() => {
                    // DoÄŸrudan /about sayfasÄ±na yÃ¶nlendir
                    window.location.href = '/about';
                  }}
                >
                  Daha Fazla Bilgi
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* GÃ¶rsel - hep saÄŸda kalacak */}
          <motion.div 
            variants={imageVariants}
            className="relative overflow-visible mx-auto sm:mx-0 max-w-sm sm:max-w-md md:max-w-lg lg:max-w-full mb-8 sm:mb-0"
          >
            <div className="absolute -inset-3 sm:-inset-4 bg-gradient-to-r from-[#A97142] via-[#F7E27C] to-[#A97142] rounded-lg opacity-30 blur-lg z-0"></div>
            
            {/* KÃ¶ÅŸe Ã§erÃ§eve elementleri */}
            <div className="absolute -top-4 sm:-top-6 -left-4 sm:-left-6 w-[40px] sm:w-[60px] h-[40px] sm:h-[60px] z-30 pointer-events-none">
              <img src="/frames/solust.png" alt="" className="w-full h-full object-contain" />
            </div>
            <div className="absolute -top-4 sm:-top-6 -right-4 sm:-right-6 w-[40px] sm:w-[60px] h-[40px] sm:h-[60px] z-30 pointer-events-none">
              <img src="/frames/sagust.png" alt="" className="w-full h-full object-contain" />
            </div>
            <div className="absolute -bottom-4 sm:-bottom-6 -left-4 sm:-left-6 w-[40px] sm:w-[60px] h-[40px] sm:h-[60px] z-30 pointer-events-none">
              <img src="/frames/solalt.png" alt="" className="w-full h-full object-contain" />
            </div>
            <div className="absolute -bottom-4 sm:-bottom-6 -right-4 sm:-right-6 w-[40px] sm:w-[60px] h-[40px] sm:h-[60px] z-30 pointer-events-none">
              <img src="/frames/sagalt.png" alt="" className="w-full h-full object-contain" />
            </div>
            
            <img 
              src={image} 
              alt="MÃ¼zik EtkinliÄŸi" 
              className="w-full h-auto object-cover rounded-lg relative z-20 shadow-lg sm:shadow-xl"
              style={{ maxHeight: '350px', minHeight: '200px', objectPosition: 'center 25%' }}
              onError={(e) => {
                e.currentTarget.src = '/image.png';
              }}
            />
            
            {/* GÃ¶rsel dekoru */}
            <div className="absolute -bottom-3 sm:-bottom-4 -right-3 sm:-right-4 w-12 sm:w-16 md:w-20 h-12 sm:h-16 md:h-20 bg-gradient-to-r from-[#A97142] via-[#F7E27C] to-[#A97142] rounded-full blur-lg opacity-70 z-10"></div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default About; 
