import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

// Sayfa animasyon varyasyonlarÄ±
const pageVariants = {
  initial: { opacity: 0 },
  animate: { 
    opacity: 1,
    transition: { 
      duration: 0.5,
      staggerChildren: 0.2 
    }
  },
  exit: { opacity: 0 }
};

const itemVariants = {
  initial: { opacity: 0, y: 30 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.7, ease: "easeOut" }
  }
};

const About: React.FC = () => {
  // Sekme sistemi iÃ§in aktif sekmeyi izleyen state
  const [activeTab, setActiveTab] = useState<'vision' | 'mission' | 'values'>('vision');

  // Vizyon & Misyon iÃ§erikleri
  const tabContents = {
    vision: {
      title: "Vizyonumuz",
      content: "Live Music Venue, Ä°stanbul'un kÃ¼ltÃ¼rel mirasÄ±nÄ± modern yaÅŸamla buluÅŸturarak, gazino ve eÄŸlence dÃ¼nyasÄ±nda lider bir marka olmayÄ± hedeflemektedir. Vizyonumuz, her geÃ§en gÃ¼n sanatÄ±, mÃ¼ziÄŸi ve geleneksel eÄŸlenceyi daha fazla insanla buluÅŸturmak, unutulmaz deneyimler yaratarak sektÃ¶rdeki Ã¶ncÃ¼lÃ¼ÄŸÃ¼mÃ¼zÃ¼ sÃ¼rdÃ¼rmektir. Misafirlerimize eÅŸsiz bir atmosferde, her detayÄ±n Ã¶zenle dÃ¼ÅŸÃ¼nÃ¼ldÃ¼ÄŸÃ¼ bir dÃ¼nya sunarak, hem eÄŸlencenin hem de zarafetin simgesi olmayÄ± amaÃ§lÄ±yoruz. Live Music Venue, sadece bir mekan deÄŸil; bir yaÅŸam tarzÄ±, bir kÃ¼ltÃ¼r haline gelmeyi hedefliyor.",
    },
    mission: {
      title: "Misyonumuz",
      content: "Live Music Venue olarak misyonumuz, Ä°stanbul'un gece hayatÄ±na zarafet, keyif ve unutulmaz anlar katmaktÄ±r. Geleneksel gazino kÃ¼ltÃ¼rÃ¼nÃ¼ modern bir atmosferde yeniden hayata geÃ§irerek, her misafirimize mÃ¼ziÄŸin ve lezzetin bÃ¼yÃ¼lÃ¼ birleÅŸimiyle Ã¶zel bir deneyim sunuyoruz. Her anÄ± Ã¶zenle tasarlanmÄ±ÅŸ, her gecesi unutulmaz kÄ±lÄ±nmÄ±ÅŸ bir dÃ¼nya yaratmak; kusursuz hizmet ve sahne performanslarÄ±yla misafirlerime sÄ±radÄ±ÅŸÄ± bir eÄŸlence sunmaktÄ±r. Live Music Venue, yalnÄ±zca bir eÄŸlence mekanÄ± deÄŸil, aynÄ± zamanda bir yaÅŸam tarzÄ±, bir anÄ± biriktirme yeridir.",
    },
    values: {
      title: "DeÄŸerlerimiz",
      content: `
        <div class="space-y-4">
          <div class="flex items-start gap-3">
            <span class="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-r from-[#A97142] to-[#F7E27C] flex items-center justify-center text-[#002C50] font-bold">1</span>
            <div>
              <h4 class="font-semibold text-[#F7E27C] mb-1">Zarafet ve ÅÄ±klÄ±k</h4>
              <p>Her detayda mÃ¼kemmeliyet arayarak, zarif bir atmosfer ve ÅŸÄ±k bir deneyim sunmayÄ± taahhÃ¼t ederiz. Live Music Venue, her zaman elit bir duruÅŸ sergileyerek misafirlerine Ã¶zel hissettirmeyi amaÃ§lar.</p>
            </div>
          </div>

          <div class="flex items-start gap-3">
            <span class="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-r from-[#A97142] to-[#F7E27C] flex items-center justify-center text-[#002C50] font-bold">2</span>
            <div>
              <h4 class="font-semibold text-[#F7E27C] mb-1">MÃ¼ziÄŸin GÃ¼cÃ¼</h4>
              <p>MÃ¼ziÄŸi, yalnÄ±zca bir eÄŸlence aracÄ± deÄŸil, bir duygu, bir baÄŸ kurma aracÄ± olarak gÃ¶rÃ¼rÃ¼z. Her performans, dinleyicinin ruhuna dokunarak unutulmaz anlar yaratÄ±r.</p>
            </div>
          </div>

          <div class="flex items-start gap-3">
            <span class="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-r from-[#A97142] to-[#F7E27C] flex items-center justify-center text-[#002C50] font-bold">3</span>
            <div>
              <h4 class="font-semibold text-[#F7E27C] mb-1">Misafir OdaklÄ±lÄ±k</h4>
              <p>Misafirlerimizin memnuniyeti, her zaman Ã¶nceliÄŸimizdir. Onlara her ziyaretlerinde mÃ¼kemmel bir deneyim sunmak iÃ§in sÃ¼rekli olarak hizmetimizi geliÅŸtiririz.</p>
            </div>
          </div>

          <div class="flex items-start gap-3">
            <span class="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-r from-[#A97142] to-[#F7E27C] flex items-center justify-center text-[#002C50] font-bold">4</span>
            <div>
              <h4 class="font-semibold text-[#F7E27C] mb-1">Gelenek ve Yenilik</h4>
              <p>Ä°stanbul'un kÃ¶klÃ¼ kÃ¼ltÃ¼rÃ¼nden ilham alÄ±rken, modern dokunuÅŸlar ve yenilikÃ§i yaklaÅŸÄ±mlarla eÄŸlence anlayÄ±ÅŸÄ±nÄ± taze ve dinamik tutarÄ±z.</p>
            </div>
          </div>

          <div class="flex items-start gap-3">
            <span class="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-r from-[#A97142] to-[#F7E27C] flex items-center justify-center text-[#002C50] font-bold">5</span>
            <div>
              <h4 class="font-semibold text-[#F7E27C] mb-1">Ã–zen ve Kalite</h4>
              <p>Yiyecek ve iÃ§eceklerden hizmete kadar her ÅŸeyde kaliteyi Ã¶n planda tutarÄ±z. Her detay, Live Music Venue'nÄ±n standartlarÄ±na uygun olarak titizlikle seÃ§ilir ve hazÄ±rlanÄ±r.</p>
            </div>
          </div>

          <div class="flex items-start gap-3">
            <span class="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-r from-[#A97142] to-[#F7E27C] flex items-center justify-center text-[#002C50] font-bold">6</span>
            <div>
              <h4 class="font-semibold text-[#F7E27C] mb-1">Ä°lham ve YaratÄ±cÄ±lÄ±k</h4>
              <p>Live Music Venue, her anÄ± sanatla buluÅŸturur. YaratÄ±cÄ±lÄ±ÄŸÄ± ve Ã¶zgÃ¼nlÃ¼ÄŸÃ¼ kutlar, misafirlerine sÄ±radÄ±ÅŸÄ± bir atmosferde unutulmaz bir deneyim sunar.</p>
            </div>
          </div>
        </div>
      `
    }
  };

  // TarihÃ§e veri modeli
  const timeline = [
    {
      year: "2002",
      title: "Maranda Hotel",
      description: "Laleli'de turizm ve otelcilik sektÃ¶rÃ¼ne ilk adÄ±m."
    },
    {
      year: "2019",
      title: "Ä°nterstar Hotel",
      description: "Sultanahmet'te bÃ¼yÃ¼yen otelcilik tecrÃ¼besi."
    },
    {
      year: "2023",
      title: "Newflorenta Hotel",
      description: "Sirkeci CaÄŸaloÄŸlu'nda yeni bir marka."
    },
    {
      year: "2025",
      title: "Sistina Old City Hotel",
      description: "SÃ¼leymaniye'de tarihi atmosferde modern konfor."
    },
    {
      year: "2025",
      title: "Live Music Venue",
      description: "Ä°stanbul'un eÄŸlence dÃ¼nyasÄ±na yeni bir soluk getiren, geleneksel gazino kÃ¼ltÃ¼rÃ¼nÃ¼ modern dokunuÅŸlarla yeniden yorumlayan Live Music Venue, yÄ±llarÄ±n otelcilik tecrÃ¼besiyle harmanlanmÄ±ÅŸ benzersiz bir deneyim sunuyor."
    }
  ];

  return (
    <div className="min-h-screen bg-[#003366] text-white">
      <Navbar />
      
      <motion.div
        initial="initial"
        animate="animate"
        exit="exit"
        variants={pageVariants}
        className="pt-[80px]" // Navbar yÃ¼ksekliÄŸi iÃ§in padding
      >
        {/* 1. Sayfa BaÅŸlÄ±ÄŸÄ± BÃ¶lÃ¼mÃ¼ */}
        <section className="py-24 relative bg-gradient-to-b from-[#002C50] to-[#003366] overflow-hidden">
          {/* Dekoratif arka plan unsurlarÄ± */}
          <div className="absolute inset-0 overflow-hidden">
            <svg className="absolute left-0 top-0 opacity-10" width="400" height="400" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" stroke="#F7E27C" strokeWidth="0.5" fill="none" />
            </svg>
            <svg className="absolute right-0 bottom-0 opacity-10" width="400" height="400" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" stroke="#F7E27C" strokeWidth="0.5" fill="none" />
            </svg>
          </div>
          
          <div className="container mx-auto px-4 relative z-10">
            <motion.div 
              className="text-center max-w-4xl mx-auto"
              variants={itemVariants}
            >
              <motion.h1 
                className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 inline-block"
                style={{ 
                  background: 'linear-gradient(90deg, #A97142, #F7E27C, #A97142)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundSize: '200% auto'
                }}
                animate={{ 
                  backgroundPosition: ['0% center', '200% center'],
                }}
                transition={{ 
                  duration: 5,
                  repeat: Infinity,
                  repeatType: 'reverse'
                }}
              >
                HakkÄ±mÄ±zda
              </motion.h1>
              
              <motion.p 
                className="text-lg md:text-xl text-[#F7E2AC] leading-relaxed mx-auto"
                variants={itemVariants}
              >
                SanatÃ§Ä±lar ve mÃ¼zikseverler arasÄ±nda kÃ¶prÃ¼ kurarak, unutulmaz mÃ¼zikal deneyimler yaratÄ±yoruz. Live Music Venue organizasyonu olarak amacÄ±mÄ±z, mÃ¼ziÄŸin birleÅŸtirici gÃ¼cÃ¼nÃ¼ kullanarak insanlarÄ± bir araya getirmek ve sanatÄ±n toplum Ã¼zerindeki olumlu etkisini artÄ±rmaktÄ±r.
              </motion.p>
            </motion.div>
          </div>
        </section>

        {/* 2. Vizyon & Misyon BÃ¶lÃ¼mÃ¼ */}
        <section className="py-20 bg-[#002244]">
          <div className="container mx-auto px-4">
            <motion.div 
              className="max-w-5xl mx-auto"
              variants={itemVariants}
            >
              <motion.h2 
                className="text-3xl md:text-4xl font-bold text-center mb-12"
                variants={itemVariants}
              >
                <span className="text-[#F7E27C]">Vizyon & Misyon</span>
              </motion.h2>
              
              {/* Sekme butonlarÄ± */}
              <div className="flex flex-wrap justify-center gap-4 mb-10">
                {(['vision', 'mission', 'values'] as const).map((tab) => (
                  <motion.button
                    key={tab}
                    className={`py-3 px-6 rounded-full text-sm md:text-base font-medium transition-all duration-300 ${
                      activeTab === tab 
                        ? 'bg-[#F7E27C] text-[#002C50]' 
                        : 'bg-[#002C50] text-[#F7E2AC] hover:bg-[#002C50]/80'
                    }`}
                    onClick={() => setActiveTab(tab)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {tabContents[tab].title}
                  </motion.button>
                ))}
              </div>
              
              {/* Sekme iÃ§erikleri */}
              <div className="bg-[#002C50]/50 backdrop-blur-sm rounded-xl p-8 md:p-10">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <h3 className="text-2xl md:text-3xl font-semibold mb-4 text-[#F7E27C]">
                      {tabContents[activeTab].title}
                    </h3>
                    {activeTab === 'values' ? (
                      <div 
                        className="text-[#F7E2AC] leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: tabContents[activeTab].content }}
                      />
                    ) : (
                      <p className="text-[#F7E2AC] leading-relaxed">
                        {tabContents[activeTab].content}
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 3. TarihÃ§e BÃ¶lÃ¼mÃ¼ */}
        <section className="py-20 bg-[#001F3A] relative">
          {/* Nota deseni arka plan */}
          <div className="absolute inset-0 opacity-5">
            {Array.from({ length: 20 }).map((_, i) => (
              <svg
                key={i}
                className="absolute"
                width="30"
                height="30"
                viewBox="0 0 24 24"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  transform: `rotate(${Math.random() * 360}deg)`
                }}
              >
                <path
                  fill="#F7E27C"
                  d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"
                />
              </svg>
            ))}
          </div>
          
          <div className="container mx-auto px-4 relative z-10">
            <motion.h2 
              className="text-3xl md:text-4xl font-bold text-center mb-16"
              style={{ 
                background: 'linear-gradient(90deg, #A97142, #F7E27C, #A97142)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
              variants={itemVariants}
            >
              TarihÃ§emiz
            </motion.h2>
            
            <div className="max-w-4xl mx-auto relative">
              {/* Ana Ã§izgi (yukarÄ±dan aÅŸaÄŸÄ±ya) */}
              <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-[#A97142] via-[#F7E27C] to-[#A97142] transform -translate-x-1/2 z-0"></div>
              
              {/* Zaman Ã§izelgesi */}
              <div className="space-y-0">
                {timeline.map((item, index) => {
                  // Son Ã¶ÄŸenin Ã¶ncesinde "Yeni Bir DÃ¶nem" bÃ¶lÃ¼mÃ¼nÃ¼ gÃ¶ster
                  const showNewEra = index === timeline.length - 1;
                  const isEven = index % 2 === 0;
                  
                  return (
                    <React.Fragment key={item.year}>
                      {showNewEra && (
                        <div className="relative py-8">
                          {/* Yatay Ã§izgi */}
                          <div className="absolute left-0 right-0 top-1/2 h-px bg-gradient-to-r from-[#A97142] via-[#F7E27C] to-[#A97142] transform -translate-y-1/2 z-10"></div>
                          
                          {/* "Yeni Bir DÃ¶nem" etiketi */}
                          <div className="relative z-20 flex justify-center">
                            <div className="bg-[#001F3A] px-8 py-3 rounded-full border-2 border-[#F7E27C] shadow-lg">
                              <span className="text-[#F7E27C] font-serif text-lg bg-[#001F3A] whitespace-nowrap">
                                Yeni Bir DÃ¶nem
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      <motion.div 
                        className="flex flex-col md:grid md:grid-cols-[1fr,auto,1fr] relative py-12"
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.6, delay: index * 0.2 }}
                      >
                        {/* Sol taraf (Ã§ift index) */}
                        <div className={`flex ${isEven ? 'md:justify-end' : 'md:order-3 md:justify-start'} mb-4 md:mb-0`}>
                          {isEven ? (
                            <div className={`${isEven ? 'mr-6' : 'ml-6'} ${
                              showNewEra 
                                ? 'bg-gradient-to-br from-[#002744]/90 to-[#002744]/70 p-7 border-[#F7E27C]/40 shadow-[0_0_15px_rgba(247,226,124,0.1)]' 
                                : 'bg-[#002744]/70 p-6 border-[#F7E27C]/20'
                            } rounded-lg border w-full max-w-sm
                              backdrop-blur-sm transition-all duration-300 group relative`}
                            >
                              {showNewEra && (
                                <div className="absolute -inset-px bg-gradient-to-r from-[#A97142]/10 via-[#F7E27C]/10 to-[#A97142]/10 rounded-lg blur-sm -z-10"></div>
                              )}
                              <h3 className={`${
                                showNewEra ? 'text-2xl' : 'text-xl'
                              } font-semibold mb-3 text-transparent bg-gradient-to-r from-[#A97142] to-[#F7E27C] bg-clip-text`}>
                                {item.title}
                              </h3>
                              <p className={`${
                                showNewEra ? 'text-[#F7E2AC] text-lg' : 'text-[#F7E2AC]/90'
                              }`}>
                                {item.description}
                              </p>
                            </div>
                          ) : null}
                        </div>
                        
                        {/* YÄ±l dairesi - Orta */}
                        <div className="md:col-start-2 flex justify-center items-center">
                          <div 
                            className={`flex items-center justify-center rounded-full font-bold shadow-lg
                            bg-gradient-to-r from-[#A97142] via-[#F7E27C] to-[#A97142] text-[#002C50] ${
                              showNewEra ? 'w-20 h-20 text-xl' : 'w-16 h-16'
                            }`}
                          >
                            {item.year}
                          </div>
                        </div>
                        
                        {/* SaÄŸ taraf (tek index) */}
                        <div className={`flex ${!isEven ? 'md:justify-start' : 'md:order-3 md:justify-end'} mt-4 md:mt-0`}>
                          {!isEven ? (
                            <div className={`${!isEven ? 'ml-6' : 'mr-6'} ${
                              showNewEra 
                                ? 'bg-gradient-to-br from-[#002744]/90 to-[#002744]/70 p-7 border-[#F7E27C]/40 shadow-[0_0_15px_rgba(247,226,124,0.1)]' 
                                : 'bg-[#002744]/70 p-6 border-[#F7E27C]/20'
                            } rounded-lg border w-full max-w-sm
                              backdrop-blur-sm transition-all duration-300 group relative`}
                            >
                              {showNewEra && (
                                <div className="absolute -inset-px bg-gradient-to-r from-[#A97142]/10 via-[#F7E27C]/10 to-[#A97142]/10 rounded-lg blur-sm -z-10"></div>
                              )}
                              <h3 className={`${
                                showNewEra ? 'text-2xl' : 'text-xl'
                              } font-semibold mb-3 text-transparent bg-gradient-to-r from-[#A97142] to-[#F7E27C] bg-clip-text`}>
                                {item.title}
                              </h3>
                              <p className={`${
                                showNewEra ? 'text-[#F7E2AC] text-lg' : 'text-[#F7E2AC]/90'
                              }`}>
                                {item.description}
                              </p>
                            </div>
                          ) : null}
                        </div>
                      </motion.div>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </motion.div>
      
      <Footer 
        description="Live Music Venue geÃ§miÅŸin Ä±ÅŸÄ±ÄŸÄ±nda bugÃ¼nÃ¼n ritminde" 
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
    </div>
  );
};

export default About; 
