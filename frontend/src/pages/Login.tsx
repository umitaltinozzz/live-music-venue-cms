import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminInput from '../components/ui/AdminInput';
import AdminButton from '../components/ui/AdminButton';
import { useToast } from '../components/ui/Toast';
import axios from 'axios';
import { backendUrl } from '../config';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { showToast, ToastContainer } = useToast();
  
  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
  });
  
  const [errors, setErrors] = useState({
    email: '',
    password: '',
  });
  
  const [isLoading, setIsLoading] = useState(false);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredentials(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Hata mesajlarÄ±nÄ± temizle
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };
  
  const validateForm = () => {
    const newErrors = {
      email: '',
      password: '',
    };
    
    if (!credentials.email) {
      newErrors.email = 'E-posta adresi gereklidir';
    } else if (!/\S+@\S+\.\S+/.test(credentials.email)) {
      newErrors.email = 'GeÃ§erli bir e-posta adresi giriniz';
    }
    
    if (!credentials.password) {
      newErrors.password = 'Åifre gereklidir';
    }
    
    setErrors(newErrors);
    return !newErrors.email && !newErrors.password;
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      // Backend'e giriÅŸ isteÄŸi gÃ¶nder
      const response = await axios.post(`${backendUrl}/api/v1/login`, credentials);
      if (response.data && response.data.token) {
        // JWT token'Ä± localStorage'a kaydet
        localStorage.setItem('token', response.data.token);
        showToast('GiriÅŸ baÅŸarÄ±lÄ±. YÃ¶nlendiriliyorsunuz...', 'success');
        setTimeout(() => {
          navigate('/admin');
        }, 1000);
      } else {
        showToast('GiriÅŸ baÅŸarÄ±sÄ±z. YanÄ±t hatalÄ±.', 'error');
      }
    } catch (error: any) {
      showToast('KullanÄ±cÄ± adÄ± veya ÅŸifre hatalÄ±', 'error');
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-4">
      <ToastContainer />
      
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">YÃ¶netici GiriÅŸi</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Admin paneline eriÅŸmek iÃ§in giriÅŸ yapÄ±n
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <AdminInput
            label="E-posta"
            type="text"
            name="email"
            value={credentials.email}
            onChange={handleChange}
            placeholder="E-posta adresiniz"
            error={errors.email}
            autoComplete="email"
          />
          
          <AdminInput
            label="Åifre"
            type="password"
            name="password"
            value={credentials.password}
            onChange={handleChange}
            placeholder="Åifreniz"
            error={errors.password}
            autoComplete="current-password"
          />
          
          <div className="pt-4">
            <AdminButton
              type="submit"
              isLoading={isLoading}
              className="w-full"
            >
              GiriÅŸ Yap
            </AdminButton>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login; 
