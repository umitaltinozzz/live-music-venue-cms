import React, { useState, useEffect } from 'react';
import { useToast } from '../../components/ui/Toast';
import AdminButton from '../../components/ui/AdminButton';
import api from '../../api/api';
import { backendUrl } from '../../config';

// API base URL
const API_BASE_URL = `${backendUrl}/api/v1`;

// Frontend mesaj formu verisi
interface ContactFormData {
  name: string;
  email: string;
  phone?: string; // Opsiyonel alan (backend'de yok)
  subject: string;
  message: string;
}

// Backend'den gelen mesaj verisi
interface BackendMessage {
  id: number;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  is_read: boolean;
  received_at: string;
}

// Admin panelde kullanÄ±lan geniÅŸletilmiÅŸ mesaj verisi
interface Message {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  date: string;
  read: boolean;
}

const MessagesManager: React.FC = () => {
  const { showToast, ToastContainer } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [detailedMessage, setDetailedMessage] = useState<Message | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'read' | 'unread'>('all');
  const [newMessageForm, setNewMessageForm] = useState<ContactFormData>({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [showNewMessageModal, setShowNewMessageModal] = useState(false);
  
  // MesajlarÄ± API'den Ã§ekme
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setIsLoading(true);
        // Backend API endpoint'ini kullan
        const response = await api.get('/messages/');
        const backendData: BackendMessage[] = Array.isArray(response.data) ? response.data : [];
        
        // Backend verisini frontend formatÄ±na dÃ¶nÃ¼ÅŸtÃ¼r
        const messageData: Message[] = backendData.map(item => ({
          id: item.id.toString(),
          name: item.name,
          email: item.email,
          phone: '', // Backend'de yok, boÅŸ string olarak ayarla
          subject: item.subject || '',
          message: item.message,
          date: item.received_at,
          read: item.is_read
        }));
        
        setMessages(messageData);
      } catch (error) {
        console.error('Mesajlar yÃ¼klenirken hata oluÅŸtu:', error);
        showToast('Mesajlar yÃ¼klenirken bir hata oluÅŸtu', 'error');
        setMessages([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMessages();
  }, []);
  
  // Test mesajÄ± oluÅŸturma formu iÅŸlevi
  const handleNewMessageInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewMessageForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCreateTestMessage = () => {
    setShowNewMessageModal(true);
  };

  const submitTestMessage = async () => {
    try {
      await api.post('/messages/', newMessageForm);
      showToast('Test mesajÄ± baÅŸarÄ±yla oluÅŸturuldu', 'success');
      setShowNewMessageModal(false);
      // MesajlarÄ± yeniden yÃ¼kle
      const response = await api.get('/messages/');
      const backendData: BackendMessage[] = Array.isArray(response.data) ? response.data : [];
      
      const messageData: Message[] = backendData.map(item => ({
        id: item.id.toString(),
        name: item.name,
        email: item.email,
        phone: '',
        subject: item.subject || '',
        message: item.message,
        date: item.received_at,
        read: item.is_read
      }));
      
      setMessages(messageData);
    } catch (error) {
      console.error('Test mesajÄ± oluÅŸturulurken hata:', error);
      showToast('Test mesajÄ± oluÅŸturulamadÄ±', 'error');
    }
  };
  
  // Mesaj okundu olarak iÅŸaretleme
  const markAsRead = async (id: string, isRead: boolean = true) => {
    try {
      // Backend API endpoint'ini kullan
      await api.patch(`/messages/${id}/read`, { is_read: isRead });
      setMessages(prevMessages => 
        prevMessages.map(msg => 
          msg.id === id ? { ...msg, read: isRead } : msg
        )
      );
      showToast(
        isRead ? 'Mesaj okundu olarak iÅŸaretlendi' : 'Mesaj okunmadÄ± olarak iÅŸaretlendi',
        'success'
      );
    } catch (error) {
      console.error('Mesaj durumu gÃ¼ncellenirken hata oluÅŸtu:', error);
      showToast('Durum gÃ¼ncellenemedi', 'error');
    }
  };
  
  // Mesaj silme
  const handleDelete = async (id: string) => {
    if (!confirm('Bu mesajÄ± silmek istediÄŸinizden emin misiniz?')) return;
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');
      await api.delete(`/messages/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      setMessages(prevMessages => prevMessages.filter(msg => msg.id !== id));
      showToast('Mesaj baÅŸarÄ±yla silindi', 'success');
      if (detailedMessage?.id === id) {
        setShowDetailModal(false);
        setDetailedMessage(null);
      }
    } catch (error) {
      console.error('Mesaj silinirken hata oluÅŸtu:', error);
      showToast('Mesaj silinemedi', 'error');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Mesaj gÃ¶rÃ¼ntÃ¼leme
  const viewMessageDetails = (message: Message) => {
    setDetailedMessage(message);
    setShowDetailModal(true);
    
    if (!message.read) {
      markAsRead(message.id);
    }
  };
  
  // Filtre durumuna gÃ¶re mesajlarÄ± getir
  const getFilteredMessages = () => {
    if (!Array.isArray(messages)) return [];
    
    switch (filterStatus) {
      case 'read':
        return messages.filter(msg => msg.read);
      case 'unread':
        return messages.filter(msg => !msg.read);
      default:
        return messages;
    }
  };
  
  // Tarih formatÄ±
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };
  
  const filteredMessages = getFilteredMessages();
  const unreadCount = Array.isArray(messages) ? messages.filter(m => !m.read).length : 0;
  const readCount = Array.isArray(messages) ? messages.filter(m => m.read).length : 0;
  
  return (
    <div className="space-y-6">
      <ToastContainer />
      
      {/* BaÅŸlÄ±k ve Filtreler */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          Ä°letiÅŸim MesajlarÄ±
          {filterStatus !== 'all' && (
            <span className="ml-2 text-sm font-normal text-gray-600 dark:text-gray-400">
              ({filterStatus === 'read' ? 'OkunmuÅŸ' : 'OkunmamÄ±ÅŸ'})
            </span>
          )}
        </h2>
        
        <div className="flex space-x-2">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              filterStatus === 'all' 
                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
            }`}
          >
            TÃ¼mÃ¼ ({messages.length})
          </button>
          
          <button
            onClick={() => setFilterStatus('unread')}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              filterStatus === 'unread' 
                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
            }`}
          >
            OkunmamÄ±ÅŸ ({unreadCount})
          </button>
          
          <button
            onClick={() => setFilterStatus('read')}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              filterStatus === 'read' 
                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
            }`}
          >
            OkunmuÅŸ ({readCount})
          </button>
          
          <AdminButton 
            onClick={handleCreateTestMessage}
            variant="primary"
          >
            Test MesajÄ± OluÅŸtur
          </AdminButton>
        </div>
      </div>
      
      {/* Test MesajÄ± OluÅŸturma ModalÄ± */}
      {showNewMessageModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Test MesajÄ± OluÅŸtur</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Ä°sim
                </label>
                <input
                  type="text"
                  name="name"
                  value={newMessageForm.name}
                  onChange={handleNewMessageInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Ä°sim giriniz"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  E-posta
                </label>
                <input
                  type="email"
                  name="email"
                  value={newMessageForm.email}
                  onChange={handleNewMessageInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="E-posta giriniz"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Konu
                </label>
                <input
                  type="text"
                  name="subject"
                  value={newMessageForm.subject}
                  onChange={handleNewMessageInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Konu giriniz"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Mesaj
                </label>
                <textarea
                  name="message"
                  value={newMessageForm.message}
                  onChange={handleNewMessageInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  rows={4}
                  placeholder="MesajÄ±nÄ±zÄ± giriniz"
                ></textarea>
              </div>
            </div>
            
            <div className="flex justify-end mt-6 space-x-2">
              <button
                onClick={() => setShowNewMessageModal(false)}
                className="px-4 py-2 text-sm text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Ä°ptal
              </button>
              <button
                onClick={submitTestMessage}
                className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700"
              >
                OluÅŸtur
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Mesaj Listesi */}
      {isLoading ? (
        <div className="text-center py-10">
          <svg className="animate-spin h-10 w-10 text-blue-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="mt-2 text-gray-600 dark:text-gray-400">YÃ¼kleniyor...</p>
        </div>
      ) : !Array.isArray(filteredMessages) || filteredMessages.length === 0 ? (
        <div className="text-center py-10 bg-white dark:bg-gray-800 rounded-lg shadow">
          <p className="text-gray-600 dark:text-gray-400">
            {filterStatus === 'all' 
              ? 'HenÃ¼z mesaj bulunmuyor.'
              : filterStatus === 'unread' 
                ? 'OkunmamÄ±ÅŸ mesaj yok.'
                : 'OkunmuÅŸ mesaj yok.'
            }
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
          <table className="min-w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Durum
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  GÃ¶nderen
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Konu
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Tarih
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Ä°ÅŸlemler
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
              {filteredMessages.map((message) => (
                <tr 
                  key={message.id} 
                  className={`hover:bg-gray-50 dark:hover:bg-gray-700 ${!message.read ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                >
                  {/* Durum */}
                  <td className="px-4 py-4 whitespace-nowrap">
                    {message.read ? (
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        Okundu
                      </span>
                    ) : (
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                        OkunmadÄ±
                      </span>
                    )}
                  </td>
                  
                  {/* GÃ¶nderen */}
                  <td className="px-4 py-4">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {message.name}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {message.email}
                    </div>
                  </td>
                  
                  {/* Konu */}
                  <td className="px-4 py-4">
                    <div className="text-sm text-gray-900 dark:text-white">{message.subject}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-[200px]">
                      {message.message.substring(0, 50)}
                      {message.message.length > 50 ? '...' : ''}
                    </div>
                  </td>
                  
                  {/* Tarih */}
                  <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    {formatDate(message.date)}
                  </td>
                  
                  {/* Ä°ÅŸlemler */}
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => viewMessageDetails(message)}
                      className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      GÃ¶rÃ¼ntÃ¼le
                    </button>
                    
                    <button
                      onClick={() => markAsRead(message.id, !message.read)}
                      className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                    >
                      {message.read ? 'OkunmadÄ± Yap' : 'Okundu Yap'}
                    </button>
                    
                    <button
                      onClick={() => handleDelete(message.id)}
                      className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                    >
                      Sil
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {/* Mesaj Detay ModalÄ± */}
      {showDetailModal && detailedMessage && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            {/* Arka plan overlay */}
            <div 
              className="fixed inset-0 transition-opacity" 
              aria-hidden="true"
              onClick={() => setShowDetailModal(false)}
            >
              <div className="absolute inset-0 bg-gray-500 opacity-75 dark:bg-gray-900"></div>
            </div>
            
            {/* Modal */}
            <div className="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white mb-4">
                      {detailedMessage.subject}
                    </h3>
                    
                    <div className="mb-4 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">GÃ¶nderen:</p>
                          <p className="text-sm text-gray-900 dark:text-white">{detailedMessage.name}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Tarih:</p>
                          <p className="text-sm text-gray-900 dark:text-white">{formatDate(detailedMessage.date)}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">E-posta:</p>
                          <p className="text-sm text-gray-900 dark:text-white">{detailedMessage.email}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Telefon:</p>
                          <p className="text-sm text-gray-900 dark:text-white">{detailedMessage.phone}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-2">
                      <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Mesaj:</p>
                      <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <p className="text-sm text-gray-900 dark:text-white whitespace-pre-wrap">{detailedMessage.message}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={() => setShowDetailModal(false)}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Kapat
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleDelete(detailedMessage.id);
                  }}
                  className="mt-3 sm:mt-0 w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Sil
                </button>
                <a
                  href={`mailto:${detailedMessage.email}`}
                  className="mt-3 sm:mt-0 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm dark:bg-gray-600 dark:text-white dark:hover:bg-gray-500 dark:border-gray-500"
                >
                  YanÄ±tla
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessagesManager; 
