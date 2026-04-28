import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'default' | 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

const Logo: React.FC<LogoProps> = ({ className = '', variant = 'default', size = 'lg' }) => {
  const variants = {
    default: 'text-white',
    light: 'text-white',
    dark: 'text-primary',
  };

  // Size'a gÃ¶re boyutlarÄ± belirle
  const sizeClasses = {
    sm: 'h-[60px]',
    md: 'h-[80px]',
    lg: 'h-[104px]',
  };

  return (
    <a href="/" className={`${variants[variant]} ${className} flex items-center h-full`}>
      <img 
        src="/images/logo4.svg" 
        alt="Live Music Venue Logo" 
        className={`${sizeClasses[size]} max-w-none object-contain block leading-none select-none`}
      />
    </a>
  );
};

export default Logo; 
