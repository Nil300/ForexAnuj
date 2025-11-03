import React, { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface AvatarPreviewProps {
  url: string | null; // Can be a URL or a Data URI (SVG string)
  alt: string;
  className?: string;
}

// Check if the URL is an SVG Data URI
const isSvgDataUri = (url: string) => url.startsWith('data:image/svg+xml');

const AvatarPreview: React.FC<AvatarPreviewProps> = ({ url, alt, className }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    // Reset state when URL changes
    setIsLoaded(false);
    setHasError(false);
    
    // If we have a URL/Data URI, we assume it will load quickly (especially Data URIs)
    if (url && isSvgDataUri(url)) {
      // Data URIs are instantly available, so we mark them as loaded immediately
      setIsLoaded(true);
    }
  }, [url]);

  if (!url) {
    // If no URL is provided (e.g., profile avatar_url is null), we render nothing/skeleton
    return <Skeleton className={cn("w-full h-full rounded-full", className)} />;
  }

  const handleImageLoad = () => {
    setIsLoaded(true);
  };
  
  const handleImageError = () => {
    setIsLoaded(true);
    setHasError(true);
  };

  const renderContent = () => {
    if (hasError) {
      return (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
          ?
        </div>
      );
    }

    // Use the URL directly, whether it's a custom upload URL or a DiceBear Data URI
    return (
      <img
        src={url}
        alt={alt}
        onLoad={handleImageLoad}
        onError={handleImageError}
        // We use opacity to hide the image until it's loaded (only relevant for external URLs)
        className={cn(
          "w-full h-full rounded-full object-cover transition-opacity duration-300",
          isLoaded ? 'opacity-100' : 'opacity-0',
        )}
      />
    );
  };

  return (
    <div className={cn("relative w-full h-full", className)}>
      {/* Skeleton shown only if not loaded AND it's not an instant Data URI */}
      {!isLoaded && !isSvgDataUri(url) && (
        <Skeleton className="w-full h-full rounded-full absolute inset-0" />
      )}
      
      {renderContent()}
    </div>
  );
};

export default AvatarPreview;