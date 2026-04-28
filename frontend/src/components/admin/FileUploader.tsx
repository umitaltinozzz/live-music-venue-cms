import React, { useState, useRef, useEffect } from 'react';

interface FileUploaderProps {
  accept?: string;
  onChange: (file: File | null, previewUrl: string | null) => void;
  currentUrl?: string | null;
  label?: string;
  error?: string;
  showPreview?: boolean;
  multiple?: boolean;
}

const FileUploader: React.FC<FileUploaderProps> = ({
  accept = 'image/*',
  onChange,
  currentUrl = null,
  label = 'Dosya YÃ¼kle',
  error,
  showPreview = true,
  multiple = false,
}) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentUrl);
  const [urlInput, setUrlInput] = useState<string>('');
  const [useUrl, setUseUrl] = useState<boolean>(false);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (currentUrl) {
      setPreviewUrl(currentUrl);
    }
  }, [currentUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    setUseUrl(false);
    
    // Tek dosya iÅŸleme (normal mod)
    const file = files[0];
    const reader = new FileReader();
    
    reader.onload = () => {
      const url = reader.result as string;
      setPreviewUrl(url);
      onChange(file, url);
      
      // GÃ¶rsel boyutlarÄ±nÄ± Ã¶lÃ§
      if (file.type.startsWith('image/')) {
        const img = new Image();
        img.onload = () => {
          setDimensions({
            width: img.naturalWidth,
            height: img.naturalHeight,
          });
        };
        img.src = url;
      } else {
        setDimensions(null);
      }
    };
    
    reader.readAsDataURL(file);
  };
  
  // URL ile gÃ¶rsel ekleme
  const handleUrlSubmit = () => {
    if (urlInput) {
      setIsLoading(true);
      setUseUrl(true);
      
      // URL'den gÃ¶rsel yÃ¼kleme simÃ¼lasyonu
      const img = new Image();
      img.onload = () => {
        setPreviewUrl(urlInput);
        setIsLoading(false);
        onChange(null, urlInput);
        setDimensions({
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      };
      
      img.onerror = () => {
        setIsLoading(false);
        // Hata iÅŸleme
      };
      
      img.src = urlInput;
    }
  };
  
  // URL'den gÃ¶rsel yÃ¼klemeyi iptal et
  const cancelUrlUpload = () => {
    setUseUrl(false);
    setUrlInput('');
    setPreviewUrl(null);
    onChange(null, null);
    setDimensions(null);
  };
  
  // Dosya SÃ¼rÃ¼kle-BÄ±rak
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  
  const handleDragLeave = () => {
    setIsDragging(false);
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      setUseUrl(false);
      
      const reader = new FileReader();
      reader.onload = () => {
        const url = reader.result as string;
        setPreviewUrl(url);
        onChange(file, url);
        
        // GÃ¶rsel boyutlarÄ±nÄ± Ã¶lÃ§
        if (file.type.startsWith('image/')) {
          const img = new Image();
          img.onload = () => {
            setDimensions({
              width: img.naturalWidth,
              height: img.naturalHeight,
            });
          };
          img.src = url;
        } else {
          setDimensions(null);
        }
      };
      
      reader.readAsDataURL(file);
    }
  };
  
  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        {label}
      </label>
      
      <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
        {/* Dosya YÃ¼kleme KÄ±smÄ± */}
        <div className="flex-1">
          <div
            className={`
              border-2 border-dashed rounded-lg p-4 text-center cursor-pointer
              ${isDragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-700'}
              ${error ? 'border-red-500' : ''}
              hover:border-blue-500 dark:hover:border-blue-500 transition-colors
            `}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept={accept}
              onChange={handleFileChange}
              multiple={multiple}
            />
            
            {isLoading ? (
              <div className="py-4 flex justify-center">
                <svg className="animate-spin h-8 w-8 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
            ) : (
              <div className="py-4">
                <svg className="mx-auto h-12 w-12 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Dosya yÃ¼klemek iÃ§in tÄ±klayÄ±n veya sÃ¼rÃ¼kleyip bÄ±rakÄ±n
                </p>
                <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                  Tavsiye edilen boyut: 800x600 px
                </p>
              </div>
            )}
          </div>
          
          {error && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>
        
        {/* URL GiriÅŸi KÄ±smÄ± */}
        {!multiple && (
          <div className="flex-1">
            <div className="flex">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="veya URL girin"
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-l-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
              />
              <button
                type="button"
                onClick={handleUrlSubmit}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-r-md"
              >
                Ekle
              </button>
            </div>
          </div>
        )}
      </div>
      
      {/* Ã–nizleme KÄ±smÄ± */}
      {!multiple && showPreview && previewUrl && (
        <div className="mt-4 relative">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Ã–nizleme</h3>
              <button
                type="button"
                onClick={cancelUrlUpload}
                className="text-red-500 hover:text-red-700"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
            
            {previewUrl.includes('.mp4') || previewUrl.includes('video') ? (
              <video controls className="w-full h-auto max-h-64 object-contain">
                <source src={previewUrl} type="video/mp4" />
                TarayÄ±cÄ±nÄ±z video oynatmayÄ± desteklemiyor.
              </video>
            ) : (
              <img 
                src={previewUrl} 
                alt="Preview" 
                className="w-full h-auto max-h-64 object-contain rounded" 
              />
            )}
            
            {dimensions && (
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Boyut: {dimensions.width}x{dimensions.height} px
              </p>
            )}
            
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {useUrl ? 'URL' : 'Lokal Dosya'}: {useUrl ? urlInput : 'YÃ¼klenen dosya'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUploader; 
