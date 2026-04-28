import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import { routes } from './config';

import AdminLayout from './components/admin/AdminLayout';
import EventManager from './pages/admin/EventManager';
import EventDetails from './pages/admin/EventDetails';
import ArtistManager from './pages/admin/ArtistManager';
import HeroManager from './pages/admin/HeroManager';
import MessagesManager from './pages/admin/MessagesManager';

// YapÄ±landÄ±rmadaki routes ile eÅŸleÅŸen sayfa bileÅŸenleri haritasÄ±
const pageComponents: Record<string, React.ComponentType<any>> = {
  'HomePage': Home,
  'AboutPage': About,
  'ContactPage': Contact,
  'EventsPage': Events
};

const App: React.FC = () => {
  return (
    <Routes>
      {/* Ana rotalar - config.ts'deki routes yapÄ±landÄ±rmasÄ±ndan otomatik oluÅŸturulur */}
      {routes.map((route) => (
        <Route
          key={route.path}
          path={route.path}
          element={React.createElement(pageComponents[route.name])}
        />
      ))}
      
      {/* Etkinlik detay sayfasÄ± iÃ§in Ã¶zel rota */}
      <Route path="/events/:eventId" element={<EventDetail />} />
      
      {/* Admin Routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<HeroManager />} />
        <Route path="hero" element={<HeroManager />} />
        <Route path="events" element={<EventManager />} />
        <Route path="events/:eventId/details" element={<EventDetails />} />
        <Route path="artists" element={<ArtistManager />} />
        <Route path="messages" element={<MessagesManager />} />
      </Route>
    </Routes>
  );
};

export default App;

