import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import App from './App';
import Login from './pages/Login';
import AdminLayout from './components/admin/AdminLayout';
import HeroManager from './pages/admin/HeroManager';
import ArtistManager from './pages/admin/ArtistManager';
import EventManager from './pages/admin/EventManager';
import MessagesManager from './pages/admin/MessagesManager';
import Preloader from './components/ui/Preloader';
import applyProductionProtection from './utils/logProtection';
import './index.css';

// Production ortamÄ±nda console loglarÄ±nÄ± ve geliÅŸtirici araÃ§larÄ±nÄ± engelle
//applyProductionProtection();

// Ana uygulama bileÅŸeni ile preloader'Ä± birleÅŸtiren bileÅŸen
const MainApp = () => {
  const [appLoaded, setAppLoaded] = useState(false);

  useEffect(() => {
    // Sayfa yÃ¼klendiÄŸinde event listener'larÄ± ayarla
    const handleLoad = () => {
      // Sayfa tamamen yÃ¼klenince preloader'Ä± kapat
      setAppLoaded(true);
    };

    // Sayfa zaten yÃ¼klendiyse
    if (document.readyState === 'complete') {
      handleLoad();
    } else {
      window.addEventListener('load', handleLoad);
    }

    return () => {
      window.removeEventListener('load', handleLoad);
    };
  }, []);

  return (
    <>
      {/* Preloader minDuration prop'u ile minimum gÃ¶rÃ¼nÃ¼rlÃ¼k sÃ¼resini ayarla - KaldÄ±rÄ±ldÄ± */}
      <Preloader />
      
      <Router>
        <Routes>
          {/* Ana site rotalarÄ± - App iÃ§inde yÃ¶netilecek */}
          <Route path="/*" element={<App />} />
          
          {/* Admin RotalarÄ± */}
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<HeroManager />} />
            <Route path="hero" element={<HeroManager />} />
            <Route path="artists" element={<ArtistManager />} />
            <Route path="events" element={<EventManager />} />
            <Route path="messages" element={<MessagesManager />} />
          </Route>
        </Routes>
      </Router>
    </>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MainApp />
  </React.StrictMode>,
);

