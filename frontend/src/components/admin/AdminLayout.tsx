import React, { useState, useEffect } from 'react';
import { useNavigate, NavLink, Outlet } from 'react-router-dom';
import { useToast } from '../ui/Toast';

interface AdminLayoutProps {
  children?: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const { showToast, ToastContainer } = useToast();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentPageTitle, setCurrentPageTitle] = useState('Dashboard');
  
  // Kimlik doÄŸrulama kontrolÃ¼
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      showToast('LÃ¼tfen Ã¶nce giriÅŸ yapÄ±n', 'error');
      navigate('/login');
    }
  }, [navigate, showToast]);
  
  // Sayfa baÅŸlÄ±ÄŸÄ±nÄ± ayarla (route'a gÃ¶re)
  useEffect(() => {
    const path = window.location.pathname;
    
    if (path.includes('/admin/hero')) {
      setCurrentPageTitle('Hero YÃ¶netimi');
    } else if (path.includes('/admin/artists')) {
      setCurrentPageTitle('SanatÃ§Ä± YÃ¶netimi');
    } else if (path.includes('/admin/events')) {
      setCurrentPageTitle('Etkinlik YÃ¶netimi');
    } else if (path.includes('/admin/messages')) {
      setCurrentPageTitle('Ä°letiÅŸim MesajlarÄ±');
    } else {
      setCurrentPageTitle('Dashboard');
    }
  }, []);
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    showToast('Ã‡Ä±kÄ±ÅŸ yapÄ±ldÄ±', 'info');
    navigate('/login');
  };
  
  // Sidebar aÃ§Ä±p kapama
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };
  
  // Aktif sÄ±nÄ±fÄ±
  const activeClass = "bg-blue-700 text-white";
  const inactiveClass = "text-gray-300 hover:bg-gray-700 hover:text-white";
  
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <ToastContainer />
      
      {/* Mobil sidebar toggle */}
      <div className="lg:hidden fixed top-0 left-0 z-40 p-4">
        <button 
          onClick={toggleSidebar}
          className="p-2 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
        </button>
      </div>
      
      {/* Sidebar Backdrop */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div 
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-gray-800 text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 border-b border-gray-700">
          <h1 className="text-2xl font-bold text-blue-500">Admin Panel</h1>
          <p className="text-sm text-gray-400">MÃ¼zik Etkinlikleri YÃ¶netimi</p>
        </div>
        
        <nav className="py-6 px-4 space-y-2">
          <NavLink
            to="/admin/hero"
            className={({ isActive }) => `block p-3 rounded-md ${isActive ? activeClass : inactiveClass}`}
            onClick={() => setIsSidebarOpen(false)}
          >
            <div className="flex items-center space-x-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
              </svg>
              <span>Hero</span>
            </div>
          </NavLink>
          
          <NavLink
            to="/admin/artists"
            className={({ isActive }) => `block p-3 rounded-md ${isActive ? activeClass : inactiveClass}`}
            onClick={() => setIsSidebarOpen(false)}
          >
            <div className="flex items-center space-x-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
              </svg>
              <span>SanatÃ§Ä±lar</span>
            </div>
          </NavLink>
          
          <NavLink
            to="/admin/events"
            className={({ isActive }) => `block p-3 rounded-md ${isActive ? activeClass : inactiveClass}`}
            onClick={() => setIsSidebarOpen(false)}
          >
            <div className="flex items-center space-x-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6h.008v.008H12v-.008zM12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008zm6.75-4.5h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V15zm0 2.25h.008v.008h-.008v-.008zm2.25-4.5h.008v.008H16.5v-.008zm0 2.25h.008v.008H16.5V15z" />
              </svg>
              <span>Etkinlikler</span>
            </div>
          </NavLink>
          
          <NavLink
            to="/admin/messages"
            className={({ isActive }) => `block p-3 rounded-md ${isActive ? activeClass : inactiveClass}`}
            onClick={() => setIsSidebarOpen(false)}
          >
            <div className="flex items-center space-x-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
              </svg>
              <span>Mesajlar</span>
            </div>
          </NavLink>
        </nav>
        
        <div className="absolute bottom-0 w-full p-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-2 w-full py-2 px-4 text-red-500 hover:bg-gray-700 rounded-md"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
            </svg>
            <span>Ã‡Ä±kÄ±ÅŸ Yap</span>
          </button>
        </div>
      </div>
      
      {/* Main content */}
      <div className="lg:ml-64 min-h-screen">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 shadow-md py-4 px-6">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-800 dark:text-white">{currentPageTitle}</h1>
            
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                A
              </div>
              <span className="hidden md:inline text-gray-700 dark:text-gray-300">Admin</span>
            </div>
          </div>
        </header>
        
        {/* Content area */}
        <main className="container mx-auto px-6 py-8">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout; 
