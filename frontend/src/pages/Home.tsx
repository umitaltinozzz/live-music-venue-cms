import React, { useEffect, useState } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Hero from '../components/sections/Hero';
import About from '../components/sections/About';
import { Artists } from '../components/sections/Artists';
import Events from '../components/sections/Events';
import { Artist } from '../components/sections/Artists';
import { getHomeData } from '../api/api';

// API'den gelecek veri tipi
interface HomeData {
  hero?: {
    title: string;
    description: string;
    eventDate: string;
  };
  about?: {
    title: string;
    description: string;
    image: string;
  };
  artists?: Artist[]; // Artists.tsx'ten gelen Artist tipini kullanÄ±yoruz
  events?: Array<{
    id: number;
    title: string;
    artist: string;
    location: string;
    date: string;
    time: string;
    image?: string;
  }>;
  footer?: {
    description: string;
    contactInfo: {
      address: string;
      email: string;
      phone: string;
      secondPhone: string;
      workHours: string;
    };
  };
}

const Home: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<HomeData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // API'den veri Ã§ekme - api.ts'deki getHomeData fonksiyonunu kullan
        // const response = await getHomeData();
        // setData(response.data);

        // API gerÃ§ekleÅŸtirilene kadar dummy data ile devam ediyoruz
        setTimeout(() => {
          setData({});
          setLoading(false);
        }, 1000);
      } catch (err) {
        setError('Veri yÃ¼klenirken bir hata oluÅŸtu.');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-primary px-4 sm:px-6">
        <div className="text-white text-center max-w-sm mx-auto">
          <div className="w-12 h-12 sm:w-16 sm:h-16 border-3 sm:border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-3 sm:mb-4"></div>
          <p className="text-sm sm:text-base">YÃ¼kleniyor...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-primary px-4 sm:px-6">
        <div className="text-white text-center max-w-sm mx-auto bg-primary-dark/30 p-6 sm:p-8 rounded-xl shadow-lg border border-blue-900/30">
          <p className="text-accent text-lg sm:text-xl mb-3 sm:mb-4">ğŸ˜¥</p>
          <p className="text-sm sm:text-base mb-4">{error}</p>
          <button 
            className="mt-2 sm:mt-4 px-4 py-2 bg-secondary text-sm sm:text-base rounded-lg hover:bg-accent transition-colors duration-300 touch-manipulation"
            onClick={() => window.location.reload()}
          >
            Tekrar Dene
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary overflow-x-hidden">
      <Navbar />
      
      <main>
        <Hero />
        
        <About 
          title={data?.about?.title}
          description={data?.about?.description}
          image={data?.about?.image}
        />
        
        <Artists artists={data?.artists} />
        
        <Events events={data?.events} showAllButton={true} />
      </main>
      
      <Footer 
        description={data?.footer?.description}
        contactInfo={data?.footer?.contactInfo || {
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

export default Home; 
