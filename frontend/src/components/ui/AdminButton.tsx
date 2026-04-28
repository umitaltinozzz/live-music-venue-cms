import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  colorScheme?: 'blue' | 'green' | 'red' | 'yellow' | 'gray';
  children: React.ReactNode;
}

const AdminButton: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  colorScheme,
  children,
  className = '',
  disabled,
  ...props
}) => {
  // FarklÄ± varyantlar iÃ§in sÄ±nÄ±f isimleri
  const variantClasses = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800',
    outline: 'bg-transparent border border-gray-300 hover:bg-gray-100 text-gray-800',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
  };

  // FarklÄ± renk ÅŸemalarÄ± iÃ§in sÄ±nÄ±f isimleri
  const colorSchemeClasses: Record<string, string> = {
    blue: 'bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-500',
    green: 'bg-green-600 hover:bg-green-700 text-white focus:ring-green-500',
    red: 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500',
    yellow: 'bg-yellow-600 hover:bg-yellow-700 text-white focus:ring-yellow-500',
    gray: 'bg-gray-600 hover:bg-gray-700 text-white focus:ring-gray-500',
  };

  // FarklÄ± boyutlar iÃ§in sÄ±nÄ±f isimleri
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-4 py-2',
    lg: 'text-base px-6 py-3',
  };

  // Genel buton sÄ±nÄ±flarÄ±
  const baseClasses = 'rounded-md font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors';

  // colorScheme varsa o kullanÄ±lÄ±r, yoksa variant kullanÄ±lÄ±r
  const buttonStyle = colorScheme ? colorSchemeClasses[colorScheme] : variantClasses[variant];

  return (
    <button
      className={`
        ${baseClasses}
        ${buttonStyle}
        ${sizeClasses[size]}
        ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}
      `}
      disabled={isLoading || disabled}
      {...props}
    >
      {isLoading ? (
        <div className="flex items-center justify-center">
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span>YÃ¼kleniyor...</span>
        </div>
      ) : (
        children
      )}
    </button>
  );
};

export default AdminButton; 
