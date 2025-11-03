import React, { useState, useEffect } from 'react';
import { Video, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import ImagePlaceholder from './ImagePlaceholder';
import { Tables } from '@/integrations/supabase/database.types';

type Course = Tables<'courses'>;

interface CourseThumbnailProps {
  course: Course;
  className?: string;
  fallbackImageId: string;
}

const CourseThumbnail: React.FC<CourseThumbnailProps> = ({ course, className, fallbackImageId }) => {
  // Only use the Supabase URL.
  const [currentSrc, setCurrentSrc] = useState<string | null>(course.thumbnail_url);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  // Reset state if course data changes
  useEffect(() => {
    setCurrentSrc(course.thumbnail_url);
    setHasLoaded(false);
    setHasFailed(false);
  }, [course.id, course.thumbnail_url]);

  const handleImageError = () => {
    // If the Supabase URL fails, we stop trying and use the generic fallback.
    setHasLoaded(false); 
    setHasFailed(true);
  };

  // If no URL is provided from Supabase, or if the Supabase URL failed to load,
  // we fall back to the generic ImagePlaceholder.
  if (hasFailed || !currentSrc) {
    return (
      <ImagePlaceholder 
        alt={course.title} 
        imageId={fallbackImageId}
        className={className}
      />
    );
  }

  return (
    <div className={cn("relative w-full h-full overflow-hidden", className)}>
      <img
        src={currentSrc}
        alt={`Thumbnail for ${course.title}`}
        className={cn(
          "w-full h-full object-cover transition-opacity duration-300",
          hasLoaded ? 'opacity-100' : 'opacity-0'
        )}
        onLoad={() => setHasLoaded(true)}
        onError={handleImageError}
        loading="lazy"
      />
      
      {/* Loading Skeleton/Overlay */}
      {!hasLoaded && (
        <div className="absolute inset-0 bg-secondary flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      )}

      {/* Video Icon Overlay */}
      <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition-opacity duration-300 opacity-0 hover:opacity-100">
        <Video className="w-10 h-10 text-white" />
      </div>
    </div>
  );
};

export default CourseThumbnail;