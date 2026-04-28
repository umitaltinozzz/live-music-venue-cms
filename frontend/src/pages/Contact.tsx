import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Button from '../components/ui/Button';
import { MdDirections } from 'react-icons/md';
import { backendUrl } from '../config';
import { submitContactForm } from '../api/api';

// API base URL
const API_BASE_URL = `${backendUrl}/api/v1`;

// Animasyon varyasyonlarÄ±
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

const leftItemVariants = {
  initial: { opacity: 0, x: -30 },
  animate: { 
    opacity: 1, 
    x: 0,
    transition: { duration: 0.6, ease: "easeOut" }
  }
};

// Ä°letiÅŸim formu arayÃ¼zÃ¼
interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

// Ä°letiÅŸim bilgileri
const contactInfo = {
  address: 'Yenibosna Merkez, Ali Duran Sk. No:6, 34100 BahÃ§elievler/Ä°stanbul',
  phone: '0532 206 42 75',
  secondPhone: '0532 206 63 75',
  email: 'info@venue.example',
  workHours: '7/24'
};

const Contact: React.FC = () => {
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    
    try {
      // Backend API'ye mesajÄ± gÃ¶nder
      await submitContactForm({
        name: formData.name,
        email: formData.email,
        message: formData.message
      });
      
      // BaÅŸarÄ±lÄ± gÃ¶nderim sonrasÄ± state'i gÃ¼ncelle
      setIsSubmitting(false);
      setIsSubmitted(true);
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
    } catch (err) {
      console.error('Mesaj gÃ¶nderme hatasÄ±:', err);
      setIsSubmitting(false);
      setError('MesajÄ±nÄ±z gÃ¶nderilirken bir hata oluÅŸtu. LÃ¼tfen daha sonra tekrar deneyin.');
    }
  };

  // Sosyal medya baÄŸlantÄ±larÄ±
  const socialLinks = [
    {
      name: 'instagram',
      url: 'https://www.instagram.com/venue.example/',
    },
    {
      name: 'facebook',
      url: 'https://www.facebook.com/people/Live Music Venue/61575289627766/?mibextid=wwXIfr&rdid=cLiqHts3w0scODLs&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F16AJnZRtPT%2F%3Fmibextid%3DwwXIfr',
    },
    {
      name: 'tiktok',
      url: 'https://www.tiktok.com/@venue.example?_t=ZS-8vvCUhh8Vro&_r=1',
    }
  ];

  // Sosyal medya ikonlarÄ±nÄ± render et
  const renderSocialIcon = (icon: string) => {
    switch (icon) {
      case 'instagram':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
          </svg>
        );
      case 'facebook':
        return (
          <svg className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
          </svg>
        );
      case 'tiktok':
        return (
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="currentColor" d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#002354] text-white">
      <Navbar />
      
      <motion.div
        initial="initial"
        animate="animate"
        exit="exit"
        variants={pageVariants}
        className="pt-[80px]" // Navbar yÃ¼ksekliÄŸi iÃ§in padding
      >
        {/* 1. Sayfa BaÅŸlÄ±ÄŸÄ± BÃ¶lÃ¼mÃ¼ */}
        <section className="py-24 relative bg-gradient-to-b from-[#00183C] to-[#002354] overflow-hidden">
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
                Ä°letiÅŸim
              </motion.h1>
              
              <motion.p 
                className="text-lg md:text-xl text-[#F7E2AC] leading-relaxed mx-auto"
                variants={itemVariants}
              >
                AÅŸaÄŸÄ±daki iletiÅŸim formunu kullanarak bize mesaj gÃ¶nderebilir, etkinlikler hakkÄ±nda bilgi alabilir 
                veya iÅŸ birliÄŸi Ã¶nerilerinizi paylaÅŸabilirsiniz. Size en kÄ±sa sÃ¼rede dÃ¶nÃ¼ÅŸ yapacaÄŸÄ±z.
              </motion.p>
            </motion.div>
          </div>
        </section>

        {/* 2. Ä°letiÅŸim Formu & Bilgiler BÃ¶lÃ¼mÃ¼ */}
        <section className="py-20 bg-[#001B42]">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Ä°letiÅŸim Formu - ArtÄ±k mobilde Ã¼stte */}
              <motion.div 
                className="bg-[#001B42]/90 p-8 rounded-xl shadow-xl border border-[#F7E27C]/20 order-1 md:order-1"
                variants={itemVariants}
              >
                <h2 className="text-2xl font-bold mb-6 text-[#F7E27C]">Ä°letiÅŸim Formu</h2>
                
                {isSubmitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-8"
                  >
                    <div className="mx-auto bg-gradient-to-br from-[#A97142] to-[#F7E27C] p-4 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                      <svg className="w-8 h-8 text-[#002354]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold mb-2 text-[#F7E2AC]">TeÅŸekkÃ¼rler!</h3>
                    <p className="text-[#F7E2AC] mb-6">MesajÄ±nÄ±z baÅŸarÄ±yla gÃ¶nderildi. En kÄ±sa sÃ¼rede size geri dÃ¶nÃ¼ÅŸ yapacaÄŸÄ±z.</p>
                    <Button
                      variant="outline"
                      className="border-2 border-[#F7E27C]/50 text-[#F7E27C] hover:border-[#F7E27C]"
                      onClick={() => setIsSubmitted(false)}
                    >
                      Yeni Mesaj
                    </Button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Hata mesajÄ± alanÄ± */}
                    {error && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-red-500/20 border border-red-500/50 text-red-100 px-4 py-3 rounded-lg"
                      >
                        <p>{error}</p>
                      </motion.div>
                    )}
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* Ä°sim */}
                      <motion.div 
                        variants={itemVariants}
                        className="relative"
                      >
                        <label htmlFor="name" className="block text-sm font-medium text-[#F7E2AC] mb-1">
                          AdÄ±nÄ±z
                        </label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          className="w-full bg-[#002354] border border-[#F7E27C] focus:border-[#A97142] rounded-lg p-3 text-[#F7E2AC] placeholder-[#F7E2AC]/70 focus:outline-none focus:ring-1 focus:ring-[#A97142] transition-all duration-300"
                          style={{
                            backgroundImage: 'linear-gradient(to bottom, #00183C, #002354)'
                          }}
                          placeholder="AdÄ±nÄ±z"
                        />
                      </motion.div>
                      
                      {/* E-posta */}
                      <motion.div 
                        variants={itemVariants}
                        className="relative"
                      >
                        <label htmlFor="email" className="block text-sm font-medium text-[#F7E2AC] mb-1">
                          E-posta
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="w-full bg-[#002354] border border-[#F7E27C] focus:border-[#A97142] rounded-lg p-3 text-[#F7E2AC] placeholder-[#F7E2AC]/70 focus:outline-none focus:ring-1 focus:ring-[#A97142] transition-all duration-300"
                          style={{
                            backgroundImage: 'linear-gradient(to bottom, #00183C, #002354)'
                          }}
                          placeholder="E-posta adresiniz"
                        />
                      </motion.div>
                    </div>
                    
                    {/* Konu */}
                    <motion.div 
                      variants={itemVariants}
                      className="relative"
                    >
                      <label htmlFor="subject" className="block text-sm font-medium text-[#F7E2AC] mb-1">
                        Konu
                      </label>
                      <div className="relative">
                        <select
                          id="subject"
                          name="subject"
                          value={formData.subject}
                          onChange={handleChange}
                          required
                          className="w-full appearance-none bg-[#002354] text-[#F7E2AC] border border-[#F7E27C] focus:border-[#A97142] rounded-lg p-3 focus:outline-none focus:ring-1 focus:ring-[#A97142] transition-all duration-300"
                          style={{
                            backgroundImage: 'linear-gradient(to bottom, #00183C, #002354)'
                          }}
                        >
                          <option value="" disabled className="bg-[#002354]">Bir konu seÃ§in</option>
                          <option value="Genel Bilgi" className="bg-[#002354]">Genel Bilgi</option>
                          <option value="Bilet HakkÄ±nda" className="bg-[#002354]">Bilet HakkÄ±nda</option>
                          <option value="Sponsorluk" className="bg-[#002354]">Sponsorluk</option>
                          <option value="Ä°ÅŸ BirliÄŸi" className="bg-[#002354]">Ä°ÅŸ BirliÄŸi</option>
                          <option value="BasÄ±n ve Medya" className="bg-[#002354]">BasÄ±n ve Medya</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[#F7E27C]">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>
                    </motion.div>
                    
                    {/* Mesaj */}
                    <motion.div 
                      variants={itemVariants}
                      className="relative"
                    >
                      <label htmlFor="message" className="block text-sm font-medium text-[#F7E2AC] mb-1">
                        MesajÄ±nÄ±z
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        rows={5}
                        className="w-full bg-[#002354] border border-[#F7E27C] focus:border-[#A97142] rounded-lg p-3 text-[#F7E2AC] placeholder-[#F7E2AC]/70 focus:outline-none focus:ring-1 focus:ring-[#A97142] resize-none transition-all duration-300"
                        style={{
                          backgroundImage: 'linear-gradient(to bottom, #00183C, #002354)'
                        }}
                        placeholder="MesajÄ±nÄ±zÄ± buraya yazÄ±n..."
                      ></textarea>
                    </motion.div>
                    
                    {/* GÃ¶nder Butonu */}
                    <motion.div 
                      variants={itemVariants}
                      className="text-right"
                    >
                      <motion.button
                        type="submit"
                        className={`px-6 py-3 rounded-lg font-semibold text-[#002354] bg-gradient-to-r from-[#A97142] to-[#F7E27C] hover:shadow-lg hover:shadow-[#F7E27C]/20 transition-all duration-300 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                        disabled={isSubmitting}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {isSubmitting ? (
                          <span className="flex items-center">
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-[#002354]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            GÃ¶nderiliyor...
                          </span>
                        ) : 'GÃ¶nder'}
                      </motion.button>
                    </motion.div>
                  </form>
                )}
              </motion.div>
              
              {/* Ä°letiÅŸim Bilgileri - ArtÄ±k mobilde altta */}
              <motion.div 
                className="bg-[#001B42]/90 p-8 rounded-xl shadow-xl border border-[#F7E27C]/20 order-2 md:order-2"
                variants={itemVariants}
              >
                <h2 className="text-2xl font-bold mb-6 text-[#F7E27C]">Ä°letiÅŸim Bilgileri</h2>
                
                <div className="space-y-6">
                  {/* Adres */}
                  <motion.div 
                    className="flex items-start space-x-4"
                    variants={leftItemVariants}
                  >
                    <div className="flex-shrink-0 bg-gradient-to-br from-[#A97142] to-[#F7E27C] p-3 rounded-full">
                      <svg className="w-6 h-6 text-[#002354]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-[#F7E27C] text-lg font-medium">Adres</h3>
                      <address className="text-[#F7E2AC]/80 not-italic">
                        {contactInfo.address}
                      </address>
                    </div>
                  </motion.div>
                  
                  {/* Telefon */}
                  <motion.div 
                    className="flex items-start space-x-4"
                    variants={leftItemVariants}
                  >
                    <div className="flex-shrink-0 bg-gradient-to-br from-[#A97142] to-[#F7E27C] p-3 rounded-full">
                      <svg className="w-6 h-6 text-[#002354]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-[#F7E27C] text-lg font-medium">Telefon</h3>
                      <p className="text-[#F7E2AC]/80">{contactInfo.phone}</p>
                      <p className="text-[#F7E2AC]/80 mt-1">{contactInfo.secondPhone}</p>
                    </div>
                  </motion.div>
                  
                  {/* E-posta */}
                  <motion.div 
                    className="flex items-start space-x-4"
                    variants={leftItemVariants}
                  >
                    <div className="flex-shrink-0 bg-gradient-to-br from-[#A97142] to-[#F7E27C] p-3 rounded-full">
                      <svg className="w-6 h-6 text-[#002354]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-[#F7E27C] text-lg font-medium">E-posta</h3>
                      <p className="text-[#F7E2AC]/80">{contactInfo.email}</p>
                    </div>
                  </motion.div>
                  
                  {/* Ã‡alÄ±ÅŸma Saatleri */}
                  <motion.div 
                    className="flex items-start space-x-4"
                    variants={leftItemVariants}
                  >
                    <div className="flex-shrink-0 bg-gradient-to-br from-[#A97142] to-[#F7E27C] p-3 rounded-full">
                      <svg className="w-6 h-6 text-[#002354]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-[#F7E27C] text-lg font-medium">Ã‡alÄ±ÅŸma Saatleri</h3>
                      <p className="flex items-center mt-2 text-[#F7E2AC]/80">
                        <span className="font-medium mr-2">Ã‡alÄ±ÅŸma Saatleri:</span>
                        {contactInfo.workHours}
                      </p>
                    </div>
                  </motion.div>
                  
                  {/* Sosyal Medya */}
                  <motion.div 
                    className="mt-8"
                    variants={leftItemVariants}
                  >
                    <h3 className="text-[#F7E27C] text-lg font-medium mb-4">Bizi Takip Edin</h3>
                    <div className="flex space-x-4">
                      {socialLinks.map((link) => (
                        <motion.a
                          key={link.name}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#F7E2AC] hover:text-[#F7E27C] transition-colors duration-300"
                          whileHover={{ scale: 1.1, rotate: 5 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {renderSocialIcon(link.name)}
                        </motion.a>
                      ))}
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 3. Harita BÃ¶lÃ¼mÃ¼ */}
        <section className="py-20 bg-[#002354]">
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-10"
              variants={itemVariants}
            >
              <h2 className="text-2xl md:text-3xl font-bold text-[#F7E27C]">Bize UlaÅŸÄ±n</h2>
              <p className="text-[#F7E2AC]/80 mt-2">AÅŸaÄŸÄ±daki haritada konumumuzu gÃ¶rebilirsiniz</p>
            </motion.div>
            
            <motion.div
              className="max-w-6xl mx-auto border border-[#F7E27C]/20 rounded-xl overflow-hidden hover:border-[#F7E27C]/40 transition-all duration-500"
              variants={itemVariants}
              whileHover={{ boxShadow: '0 0 25px rgba(247, 226, 124, 0.2)' }}
            >
              {/* Google Maps iframe */}
              <div className="relative w-full">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3010.4242432254644!2d28.83039721118616!3d41.0060429203376!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14cabae9982ee565%3A0x95b18ea6a6c9ceec!2sYenibosna%20Merkez%2C%20Ali%20Duran%20Sk.%20No%3A6%2C%2034100%20Bah%C3%A7elievler%2F%C4%B0stanbul!5e0!3m2!1str!2str!4v1714057807990!5m2!1str!2str"
                  className="w-full md:h-[400px] h-[300px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Live Music Venue Konum"
                  style={{ pointerEvents: 'none' }} /* HaritayÄ± sabit yapar, kaydÄ±rmayÄ± engeller */
                ></iframe>
              </div>
              
              {/* Adres bilgisi */}
              <div className="bg-[#001B42] p-4 border-t border-[#F7E27C]/20">
                <div className="flex flex-col md:flex-row items-center justify-between">
                  <div className="flex items-center text-center md:text-left w-full md:w-auto">
                    <svg className="w-5 h-5 mr-2 text-[#F7E27C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                    </svg>
                    <address className="text-[#F7E2AC]/80 not-italic">
                      {contactInfo.address}
                    </address>
                  </div>
                  
                  <div className="mt-3 md:mt-0 w-full md:w-auto flex justify-center md:justify-end">
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(contactInfo.address)}&travelmode=driving`}
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center px-4 py-2 bg-gradient-to-r from-[#A97142] to-[#F7E27C] text-[#002354] rounded-lg hover:shadow-lg hover:shadow-[#F7E27C]/20 transition-all duration-300"
                    >
                      <MdDirections className="mr-2 text-xl" />
                      Yol Tarifi Al
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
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

export default Contact; 
