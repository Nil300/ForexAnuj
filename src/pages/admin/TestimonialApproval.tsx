import React from 'react';
import { ArrowLeft, Check, X, Loader2, Quote, Star, Video, Trash2, MessageSquare, Pencil } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAdminPendingTestimonials, useUpdateTestimonial, Testimonial, useDeleteTestimonial } from '@/hooks/use-testimonials';
import { cn } from '@/lib/utils';
import StandardVideoModal from '@/components/StandardVideoModal'; // Changed import
import ImagePlaceholder from '@/components/ImagePlaceholder';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ApprovedTestimonialList from '@/components/admin/ApprovedTestimonialList';
import EditTestimonialModal from '@/components/admin/EditTestimonialModal'; // New import

const renderStars = (rating: number) => {
  return Array.from({ length: 5 }, (_, index) => (
    <Star
      key={index}
      className={cn(
        "w-4 h-4 fill-yellow-500",
        index < rating ? "text-yellow-500" : "text-gray-300 dark:text-gray-600"
      )}
    />
  ));
};

interface TestimonialReviewCardProps {
  testimonial: Testimonial;
}

const TestimonialReviewCard: React.FC<TestimonialReviewCardProps> = ({ testimonial }) => {
  const { mutate: updateTestimonial, isPending: isApproving } = useUpdateTestimonial();
  const { mutate: deleteTestimonial, isPending: isDeleting } = useDeleteTestimonial();
  
  const isBusy = isApproving || isDeleting;

  const handleApprove = () => {
    // Use update hook for approval
    updateTestimonial({ id: testimonial.id, is_approved: true });
  };

  const handleReject = () => {
    // Use delete hook for permanent rejection
    deleteTestimonial(testimonial.id);
  };
  
  const videoAvailable = !!testimonial.video_url;
  const imageId = `testimonial-${testimonial.id.slice(0, 8)}`; 

  const profileContent = (
    <div className={cn(
      "relative w-12 h-12 rounded-full overflow-hidden flex-shrink-0 mr-4",
      videoAvailable ? "cursor-pointer group" : "cursor-default"
    )}>
      <ImagePlaceholder 
        alt={testimonial.name} 
        imageId={imageId}
        className="w-full h-full"
      />
      {videoAvailable && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <Video className="w-5 h-5 text-white fill-white/80" />
        </div>
      )}
    </div>
  );

  return (
    <Card className="p-6 shadow-lg border-l-4 border-yellow-500 flex flex-col h-full">
      <CardHeader className="p-0 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            {videoAvailable && testimonial.video_url ? (
                <StandardVideoModal // Changed component name
                    videoUrl={testimonial.video_url} 
                    title={`Video Review by ${testimonial.name}`}
                >
                    {profileContent}
                </StandardVideoModal>
            ) : (
                profileContent
            )}
            <div>
              <p className="font-bold text-lg">{testimonial.name}</p>
              <p className="text-sm text-muted-foreground">{testimonial.title || 'Student'}</p>
            </div>
          </div>
          <div className="flex space-x-1">
            {renderStars(testimonial.rating)}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0 flex-grow border-t pt-4 mt-4 border-border/50">
        <p className="text-muted-foreground italic line-clamp-5">
          <Quote className="w-4 h-4 inline mr-1 text-primary" />
          {testimonial.quote}
        </p>
      </CardContent>
      <div className="mt-6 flex space-x-3">
        <EditTestimonialModal testimonial={testimonial} />
        
        <Button 
          onClick={handleApprove} 
          disabled={isBusy}
          className="flex-1 bg-green-600 hover:bg-green-700"
        >
          {isApproving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
          Approve
        </Button>
        
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" disabled={isBusy}>
              <Trash2 className="mr-2 h-4 w-4" /> Reject
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Rejection</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to permanently delete this testimonial? This action cannot be undone and will remove it from all queues.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleReject} 
                disabled={isDeleting}
                className="bg-destructive hover:bg-destructive/90"
              >
                {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Reject & Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Card>
  );
};


const TestimonialApproval: React.FC = () => {
  const { data: pendingTestimonials, isLoading, isError, error } = useAdminPendingTestimonials();

  if (isError) {
    return (
      <div className="container py-12 text-center text-destructive">
        <p>Error loading pending testimonials: {error?.message}</p>
      </div>
    );
  }

  return (
    <div className="container px-4 md:px-8 py-12">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-primary mb-2">Testimonial Manager</h1>
          <p className="text-xl text-muted-foreground">
            Review, publish, and manage all user-submitted testimonials.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/admin">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Admin Panel
          </Link>
        </Button>
      </header>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-lg mx-auto mb-6">
          <TabsTrigger value="pending" className="flex items-center">
            <MessageSquare className="w-4 h-4 mr-2" /> Pending Reviews ({pendingTestimonials?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="approved" className="flex items-center">
            <Check className="w-4 h-4 mr-2" /> Approved Reviews
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="pt-4">
          {isLoading ? (
            <div className="text-center py-10"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /> <p>Loading pending reviews...</p></div>
          ) : (
            <>
              {pendingTestimonials && pendingTestimonials.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pendingTestimonials.map((testimonial) => (
                    <TestimonialReviewCard key={testimonial.id} testimonial={testimonial} />
                  ))}
                </div>
              ) : (
                <Card className="p-10 text-center bg-secondary/50">
                  <Check className="w-10 h-10 text-green-600 mx-auto mb-4" />
                  <p className="text-lg font-medium text-muted-foreground">All caught up! No pending testimonials found.</p>
                </Card>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="approved" className="pt-4">
          <ApprovedTestimonialList />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TestimonialApproval;