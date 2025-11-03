import React from 'react';
import { Clock, Quote, Star, PlayCircle, MessageSquarePlus, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Testimonial } from '@/hooks/use-testimonials';
import { cn } from '@/lib/utils';
import CircularVideoModal from './CircularVideoModal'; // Changed import
import ImagePlaceholder from './ImagePlaceholder';
import { useSession } from './auth/SessionContextProvider';
import { useProfile, Profile } from '@/hooks/use-profile';

interface PendingTestimonialCardProps {
  testimonial: Testimonial;
}

const renderStars = (rating: number) => {
  return Array.from({ length: 5 }, (_, index) => (
    <Star
      key={index}
      className={cn(
        "w-5 h-5 fill-yellow-500",
        index < rating ? "text-yellow-500" : "text-gray-300 dark:text-gray-600"
      )}
    />
  ));
};

const PendingTestimonialCard: React.FC<PendingTestimonialCardProps> = ({ testimonial }) => {
  const { user } = useSession();
  const { data: profile } = useProfile() as { data: Profile | undefined };
  
  const videoAvailable = !!testimonial.video_url;
  const imageId = `testimonial-${testimonial.id.slice(0, 8)}`; 

  const profileContent = (
    <div className={cn(
      "relative w-14 h-14 rounded-full overflow-hidden flex-shrink-0 mr-4",
      videoAvailable ? "cursor-pointer group" : "cursor-default"
    )}>
      <ImagePlaceholder 
        alt={testimonial.name} 
        imageId={imageId}
        className="w-full h-full"
      />
      {videoAvailable && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <PlayCircle className="w-6 h-6 text-white fill-white/80" />
        </div>
      )}
    </div>
  );

  return (
    <Card className="flex flex-col justify-between p-8 shadow-xl border-t-4 border-yellow-500 bg-yellow-500/10 h-full">
      <CardHeader className="p-0 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex space-x-1">
            {renderStars(testimonial.rating)}
          </div>
          <Clock className="w-6 h-6 text-yellow-600" />
        </div>
      </CardHeader>
      <CardContent className="p-0 flex-grow min-h-[10rem]">
        <p className="text-lg text-muted-foreground italic mb-6 line-clamp-6">
          "{testimonial.quote}"
        </p>
      </CardContent>
      <div className="pt-4 border-t border-yellow-500/50">
        <div className="flex items-center mb-3">
          {videoAvailable && testimonial.video_url ? (
            <CircularVideoModal // Changed component name
              videoUrl={testimonial.video_url} 
              title={`Video Review by ${testimonial.name}`}
            >
              {profileContent}
            </CircularVideoModal>
          ) : (
            profileContent
          )}
          
          <div>
            <p className="font-bold text-base">{testimonial.name}</p>
            <p className="text-sm text-yellow-600">{testimonial.title || 'Student'}</p>
          </div>
        </div>
        <CardTitle className="text-sm font-semibold text-yellow-700 dark:text-yellow-400 flex items-center">
            <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Awaiting Admin Approval
        </CardTitle>
      </div>
    </Card>
  );
};

export default PendingTestimonialCard;