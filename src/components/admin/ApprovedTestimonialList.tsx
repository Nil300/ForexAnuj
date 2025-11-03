import React from 'react';
import { Loader2, CheckCircle, Trash2, XCircle, Pencil, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useApprovedTestimonials, useUpdateTestimonial, Testimonial, useDeleteTestimonial } from '@/hooks/use-testimonials';
import { cn } from '@/lib/utils';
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
import { showError, showSuccess } from '@/utils/toast';
import EditTestimonialModal from './EditTestimonialModal';
import StandardVideoModal from '../StandardVideoModal'; // New import

interface ApprovedTestimonialCardProps {
  testimonial: Testimonial;
}

const ApprovedTestimonialCard: React.FC<ApprovedTestimonialCardProps> = ({ testimonial }) => {
  const { mutate: updateTestimonial, isPending: isUnpublishing } = useUpdateTestimonial();
  const { mutate: deleteTestimonial, isPending: isDeleting } = useDeleteTestimonial();
  
  const isPending = isUnpublishing || isDeleting;
  const videoAvailable = !!testimonial.video_url;

  const handleUnpublish = () => {
    updateTestimonial({ id: testimonial.id, is_approved: false });
  };
  
  const handleDelete = () => {
    deleteTestimonial(testimonial.id);
  };

  return (
    <Card className="p-6 shadow-lg border-l-4 border-green-600 flex flex-col h-full">
      <CardHeader className="p-0 mb-4">
        <CardTitle className="text-lg font-bold flex items-center justify-between">
          {testimonial.name}
          <span className="text-sm font-normal text-green-600 flex items-center">
            <CheckCircle className="w-4 h-4 mr-1" /> Approved
          </span>
        </CardTitle>
        <p className="text-sm text-muted-foreground">{testimonial.title || 'Student'}</p>
      </CardHeader>
      <CardContent className="p-0 flex-grow border-t pt-4 mt-4 border-border/50">
        <p className="text-muted-foreground italic line-clamp-5">
          "{testimonial.quote}"
        </p>
      </CardContent>
      <div className="mt-6 flex space-x-3">
        <EditTestimonialModal testimonial={testimonial} />
        
        {videoAvailable && testimonial.video_url && (
            <StandardVideoModal 
                videoUrl={testimonial.video_url} 
                title={`Video Review by ${testimonial.name}`}
            >
                <Button variant="outline" size="icon" disabled={isPending}>
                    <Video className="w-4 h-4" />
                </Button>
            </StandardVideoModal>
        )}

        <Button 
          onClick={handleUnpublish} 
          disabled={isPending}
          variant="secondary"
          className="flex-1"
        >
          {isUnpublishing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <XCircle className="mr-2 h-4 w-4" />}
          Unpublish
        </Button>
        
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" disabled={isPending}>
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Permanent Deletion</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to permanently delete this testimonial by <span className="font-semibold">{testimonial.name}</span>? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleDelete} 
                disabled={isDeleting}
                className="bg-destructive hover:bg-destructive/90"
              >
                {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Delete Permanently"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Card>
  );
};


const ApprovedTestimonialList: React.FC = () => {
  // Fetching approved testimonials (which are public)
  const { data: approvedTestimonials, isLoading, isError, error } = useApprovedTestimonials();

  if (isLoading) {
    return <div className="text-center py-4"><Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" /> <p>Loading approved reviews...</p></div>;
  }

  if (isError) {
    return <div className="text-destructive text-center py-4">Error loading approved testimonials: {error.message}</div>;
  }

  if (!approvedTestimonials || approvedTestimonials.length === 0) {
    return (
      <Card className="p-10 text-center bg-secondary/50">
        <XCircle className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
        <p className="text-lg font-medium text-muted-foreground">No approved testimonials found.</p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {approvedTestimonials.map((testimonial) => (
        <ApprovedTestimonialCard key={testimonial.id} testimonial={testimonial} />
      ))}
    </div>
  );
};

export default ApprovedTestimonialList;