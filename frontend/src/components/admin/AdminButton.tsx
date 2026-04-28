import React from 'react';

interface AdminButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'warning' | 'info';
  colorScheme?: 'blue' | 'green' | 'red' | 'yellow' | 'gray';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  isLoading?: boolean;
  icon?: React.ReactNode;
}

const AdminButton: React.FC<AdminButtonProps> = ({
  children,
  onClick,
  type = 'button',
  disabled = false,
  variant = 'primary',
  colorScheme,
  size = 'md',
  className = '',
  isLoading = false,
  icon
}) => {
  // Renk ÅŸemasÄ± varsa onu kullan, yoksa variant'a gÃ¶re renk seÃ§
  const getColorClasses = () => {
    if (colorScheme) {
      switch (colorScheme) {
        case 'blue':
          return 'bg-blue-600 hover:bg-blue-700 text-white';
        case 'green':
          return 'bg-green-600 hover:bg-green-700 text-white';
        case 'red':
          return 'bg-red-600 hover:bg-red-700 text-white';
        case 'yellow':
          return 'bg-yellow-500 hover:bg-yellow-600 text-white';
        case 'gray':
          return 'bg-gray-500 hover:bg-gray-600 text-white';
        default:
          return 'bg-blue-600 hover:bg-blue-700 text-white';
      }
    } else {
      switch (variant) {
        case 'primary':
          return 'bg-blue-600 hover:bg-blue-700 text-white';
        case 'secondary':
          return 'bg-gray-600 hover:bg-gray-700 text-white';
        case 'danger':
          return 'bg-red-600 hover:bg-red-700 text-white';
        case 'success':
          return 'bg-green-600 hover:bg-green-700 text-white';
        case 'warning':
          return 'bg-yellow-500 hover:bg-yellow-600 text-white';
        case 'info':
          return 'bg-cyan-500 hover:bg-cyan-600 text-white';
        default:
          return 'bg-blue-600 hover:bg-blue-700 text-white';
      }
    }
  };

  // Boyut sÄ±nÄ±flarÄ±
  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-1 text-sm';
      case 'lg':
        return 'px-6 py-3 text-lg';
      case 'md':
      default:
        return 'px-4 py-2';
    }
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`
        ${getColorClasses()}
        ${getSizeClasses()}
        rounded-md
        flex items-center justify-center
        transition-colors duration-200
        ${disabled || isLoading ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}
      `}
    >
      {isLoading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )}
      
      {icon && !isLoading && <span className="mr-2">{icon}</span>}
      {children}
    </button>
  );
};

export default AdminButton; 
