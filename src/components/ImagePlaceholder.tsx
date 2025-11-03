import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton'; // Import Skeleton

interface ImagePlaceholderProps {
  alt: string;
  className?: string;
  // Use a specific image ID for consistent, professional stock photos
  imageId?: string; 
}

// Map of conceptual IDs to reliable Picsum image numbers, updated for trading platforms/charts
const PICSUM_MAP: { [key: string]: number } = {
  // Hero: Professional desk setup
  '1587614382088-5d6138498c78': 1084, 
  // Course 1: Chart/Graph
  '1522204532376-5768249f1e67': 1047, 
  // Course 2: Desk with multiple screens/tech
  '1590283603299-a9109627255b': 1070, 
  // Course 3: Abstract tech/lines (focus)
  '1554224155-672685734410': 1037, 
  // Course 4: Desk/screens (security/risk)
  '1579621970795-87f172277b95': 1040, 
};

const ImagePlaceholder: React.FC<ImagePlaceholderProps> = ({ alt, className, imageId = '1587614382088-5d6138498c78' }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  
  const picsumId = PICSUM_MAP[imageId] || 1084; // Default to a reliable ID
  
  // Requesting smaller dimensions (600x400) for better performance
  const imageUrl = `https://picsum.photos/id/${picsumId}/600/400`;

  return (
    <div className={cn("relative w-full h-full overflow-hidden", className)}>
      {!isLoaded && (
        // Show skeleton while loading
        <Skeleton className="absolute inset-0 w-full h-full" />
      )}
      <img
        src={imageUrl}
        alt={alt}
        onLoad={() => setIsLoaded(true)}
        // Hide the image until it's loaded to prevent broken states or layout shifts
        className={cn(
          "w-full h-full object-cover transition-opacity duration-500",
          isLoaded ? 'opacity-100' : 'opacity-0',
        )}
        loading="lazy"
      />
      {/* Optional overlay for text readability */}
      <div className="absolute inset-0 bg-black/10"></div>
    </div>
  );
};

export default ImagePlaceholder;