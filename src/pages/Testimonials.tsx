import React from 'react';
import { Quote, Star, PlayCircle, MessageSquarePlus, Loader2, LogIn } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import ImagePlaceholder from '@/components/ImagePlaceholder';
import { cn } from '@/lib/utils';
import AnimateIn from '@/components/AnimateIn';
import CircularVideoModal from '@/components/CircularVideoModal'; // Changed import
import TestimonialSubmissionModal from '@/components/TestimonialSubmissionModal';
import { useApprovedTestimonials, usePendingTestimonial, Testimonial } from '@/hooks/use-testimonials'; // Updated imports
import { useSession } from '@/components/auth/SessionContextProvider';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import PendingTestimonialCard from '@/components/PendingTestimonialCard'; // New import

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

const TestimonialCard: React.FC<{ testimonial: Testimonial, index: number }> = ({ testimonial, index }) => {
  const videoAvailable = !!testimonial.video_url;
  
  // Use a consistent image ID based on the testimonial ID for stable placeholders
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
      {/* Play icon overlay only if video is explicitly available */}
      {videoAvailable && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <PlayCircle className="w-6 h-6 text-white fill-white/80" />
        </div>
      )}
    </div>
  );

  return (
    <AnimateIn delay={index * 100} threshold={0.1}>
      <Card className="flex flex-col justify-between p-8 shadow-xl border-t-4 border-primary/50 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 h-full">
        <CardHeader className="p-0 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex space-x-1">
              {renderStars(testimonial.rating)}
            </div>
            <Quote className="w-8 h-8 text-primary opacity-50" />
          </div>
        </CardHeader>
        <CardContent className="p-0 flex-grow min-h-[10rem]">
          <p className="text-lg text-muted-foreground italic mb-6 line-clamp-6">
            "{testimonial.quote}"
          </p>
        </CardContent>
        <div className="flex items-center pt-4 border-t border-border/50">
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
            <p className="text-sm text-primary">{testimonial.title || 'Student'}</p>
          </div>
        </div>
      </Card>
    </AnimateIn>
  );
};


const TestimonialsPage: React.FC = () => {
  const { data: approvedTestimonials, isLoading: isApprovedLoading, isError: isApprovedError } = useApprovedTestimonials();
  const { data: pendingTestimonial, isLoading: isPendingLoading } = usePendingTestimonial();
  const { session, isLoading: isSessionLoading } = useSession();

  const isLoading = isApprovedLoading || isPendingLoading || isSessionLoading;

  // Combine pending testimonial (if exists) and approved testimonials
  const allTestimonials: Testimonial[] = [];
  if (pendingTestimonial) {
    allTestimonials.push(pendingTestimonial);
  }
  if (approvedTestimonials) {
    allTestimonials.push(...approvedTestimonials);
  }

  const totalTestimonials = allTestimonials.length;

  const renderTestimonials = () => {
    if (isLoading) {
      return (
        <div className="text-center py-10">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="mt-2">Loading testimonials...</p>
        </div>
      );
    }

    if (isApprovedError) {
      return (
        <div className="text-center py-10 text-destructive">
          <p>Error loading testimonials.</p>
        </div>
      );
    }

    if (totalTestimonials === 0) {
      return (
        <div className="text-center py-10 text-muted-foreground">
          <p>No approved testimonials found yet.</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {allTestimonials.map((testimonial, index) => {
          if (!testimonial.is_approved) {
            // Render the special pending card for the user's own unapproved submission
            return <PendingTestimonialCard key={testimonial.id} testimonial={testimonial} />;
          }
          // Render standard card for approved testimonials
          return <TestimonialCard key={testimonial.id} testimonial={testimonial} index={index} />;
        })}
      </div>
    );
  };

  return (
    <div className="container px-4 md:px-8 py-12">
      <header className="text-center mb-16">
        <h1 className="text-5xl font-bold tracking-tight text-foreground mb-4">
          Trusted by <span className="text-primary">{totalTestimonials}+ Students</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
          Read authentic feedback from our community members who have achieved success in the Forex market.
        </p>
        
        {/* Submission Button */}
        {!isSessionLoading && (
          session ? (
            // Only show the submission button if the user doesn't have a pending testimonial
            !pendingTestimonial && <TestimonialSubmissionModal />
          ) : (
            <div className="p-4 bg-secondary rounded-lg inline-flex items-center space-x-4">
              <p className="text-sm text-muted-foreground">Want to share your review?</p>
              <Button size="sm" asChild>
                <Link to="/login">
                  <LogIn className="w-4 h-4 mr-2" /> Login to Submit
                </Link>
              </Button>
            </div>
          )
        )}
        {/* Message if user has a pending testimonial */}
        {session && pendingTestimonial && (
            <div className="p-4 bg-yellow-500/20 border border-yellow-500/50 rounded-lg inline-block mt-4">
                <p className="text-sm text-yellow-700 dark:text-yellow-400 font-medium">
                    You have a testimonial awaiting review. You can submit a new one once the current one is approved or rejected.
                </p>
            </div>
        )}
      </header>

      {renderTestimonials()}
    </div>
  );
};

export default TestimonialsPage;