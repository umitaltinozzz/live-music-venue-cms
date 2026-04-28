import React from 'react';
import { fixImageUrl } from '../../api/api';

interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  fallbackSrc?: string;
  className?: string;
}

const Image: React.FC<ImageProps> = ({ 
  src, 
  alt, 
  fallbackSrc = '/images/placeholder.jpg',
  className = '', 
  ...rest 
}) => {
  const [imgSrc, setImgSrc] = React.useState<string>(fixImageUrl(src));
  const [error, setError] = React.useState<boolean>(false);

  React.useEffect(() => {
    setImgSrc(fixImageUrl(src));
    setError(false);
  }, [src]);

  const handleError = () => {
    if (!error) {
      setError(true);
      setImgSrc(fallbackSrc);
    }
  };

  return (
    <img
      src={imgSrc}
      alt={alt}
      onError={handleError}
      className={`w-full h-auto object-cover ${className}`}
      loading="lazy"
      {...rest}
    />
  );
};

export default Image;

