import React from 'react';

interface AvatarProps {
  src?: string;
  alt?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({
  src,
  alt = 'Avatar',
  name,
  size = 'md',
  className = '',
}) => {
  const sizes = {
    sm: 'w-10 h-10 text-lg',
    md: 'w-16 h-16 text-2xl',
    lg: 'w-24 h-24 text-4xl',
    xl: 'w-32 h-32 text-5xl',
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  if (!src) {
    return (
      <div className={`avatar-fallback ${sizes[size]} ${className}`}>
        {getInitials(name)}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-full ${sizes[size]} ${className}`}>
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
          e.currentTarget.parentElement?.classList.add('avatar-fallback');
          if (e.currentTarget.parentElement) {
            e.currentTarget.parentElement.textContent = getInitials(name);
          }
        }}
      />
    </div>
  );
};

export default Avatar; 
