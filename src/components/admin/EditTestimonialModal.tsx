import React, { useState, useRef, useEffect } from 'react';
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Star, Video, Upload, X, Check } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useUpdateTestimonial, uploadTestimonialVideo, Testimonial } from '@/hooks/use-testimonials';
import { cn } from '@/lib/utils';
import { showError, showSuccess } from '@/utils/toast';
import { supabase } from '@/integrations/supabase/supabase';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"; // Import Tabs

const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB limit
const TESTIMONIAL_BUCKET = 'testimonial-videos';

const editTestimonialFormSchema = z.object({
  name: z.string().min(2, { message: "Name is required." }),
  title: z.string().optional(),
  quote: z.string().min(20, { message: "Review must be at least 20 characters." }),
  rating: z.number().min(1).max(5),
  // Hidden field to track the current video URL
  video_url: z.string().url().optional().or(z.literal('')),
});

type EditTestimonialFormValues = z.infer<typeof editTestimonialFormSchema>;

interface EditTestimonialModalProps {
  testimonial: Testimonial;
}

const EditTestimonialModal: React.FC<EditTestimonialModalProps> = ({ testimonial }) => {
  const [open, setOpen] = useState(false);
  const { mutate: updateTestimonial, isPending: isUpdating } = useUpdateTestimonial();
  
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [videoTab, setVideoTab] = useState<'upload' | 'url'>('upload'); // New state for tabs
  const videoInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<EditTestimonialFormValues>({
    resolver: zodResolver(editTestimonialFormSchema),
    defaultValues: {
      name: testimonial.name,
      title: testimonial.title || "",
      quote: testimonial.quote,
      rating: testimonial.rating,
      video_url: testimonial.video_url || "",
    },
    values: {
      name: testimonial.name,
      title: testimonial.title || "",
      quote: testimonial.quote,
      rating: testimonial.rating,
      video_url: testimonial.video_url || "",
    },
    mode: "onChange",
  });
  
  const currentVideoUrl = form.watch('video_url');
  const isBusy = isUpdating || isUploadingVideo;
  const isVideoAttached = !!currentVideoUrl && !videoFile;
  const isNewFileSelected = !!videoFile;

  // Reset local file state when modal opens/closes
  useEffect(() => {
    if (open) {
      setVideoFile(null);
      if (videoInputRef.current) videoInputRef.current.value = '';
    }
  }, [open]);

  const handleVideoFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > MAX_VIDEO_SIZE) {
        showError("Video file size must be less than 50MB.");
        setVideoFile(null);
        event.target.value = '';
        return;
      }
      if (!file.type.startsWith('video/')) {
        showError("Please upload a valid video file.");
        setVideoFile(null);
        event.target.value = '';
        return;
      }
      setVideoFile(file);
    } else {
      setVideoFile(null);
    }
  };
  
  const deleteExistingVideo = async (url: string) => {
    try {
      const urlParts = url.split('/');
      const bucketIndex = urlParts.indexOf(TESTIMONIAL_BUCKET);
      
      if (bucketIndex === -1 || bucketIndex === urlParts.length - 1) {
          console.warn("Could not determine storage path for deletion:", url);
          return;
      }
      
      const pathInStorage = urlParts.slice(bucketIndex + 1).join('/');

      const { error: deleteError } = await supabase.storage
        .from(TESTIMONIAL_BUCKET)
        .remove([pathInStorage]);

      if (deleteError && deleteError.message !== 'The resource was not found') {
         throw deleteError;
      }
      
      showSuccess("Existing video deleted successfully.");
    } catch (error) {
      showError("Failed to delete existing video: " + (error as Error).message);
    }
  };

  const handleRemoveVideo = async () => {
    if (currentVideoUrl) {
      await deleteExistingVideo(currentVideoUrl);
    }
    // Clear the URL in the form state
    form.setValue('video_url', '', { shouldDirty: true });
    setVideoFile(null);
  };

  const onSubmit = async (values: EditTestimonialFormValues) => {
    let finalVideoUrl = values.video_url || null;

    if (videoFile) {
      setIsUploadingVideo(true);
      try {
        // 1. If there was an old video URL, delete the old file first
        if (values.video_url) {
          await deleteExistingVideo(values.video_url);
        }
        
        // 2. Upload the new video file
        finalVideoUrl = await uploadTestimonialVideo(testimonial.user_id || 'admin-edit', videoFile);
        
      } catch (error) {
        setIsUploadingVideo(false);
        return; // Stop submission if upload fails
      } finally {
        setIsUploadingVideo(false);
      }
    }

    const updatedTestimonial = {
      id: testimonial.id,
      name: values.name,
      title: values.title || null,
      quote: values.quote,
      rating: values.rating,
      video_url: finalVideoUrl,
      is_approved: testimonial.is_approved, 
    };

    updateTestimonial(updatedTestimonial, {
      onSuccess: () => {
        showSuccess("Testimonial updated successfully!");
        setOpen(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" disabled={isUpdating}>
          <Pencil className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>Edit Testimonial: {testimonial.name}</DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Alex R." {...field} disabled={isBusy} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title/Role</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Full-Time Trader" {...field} disabled={isBusy} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Rating Field */}
            <FormField
              control={form.control}
              name="rating"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rating (1-5 Stars)</FormLabel>
                  <FormControl>
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((starValue) => (
                        <Star
                          key={starValue}
                          className={cn(
                            "w-6 h-6 cursor-pointer transition-colors",
                            field.value >= starValue ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground/50",
                            isBusy && "cursor-not-allowed opacity-70"
                          )}
                          onClick={() => !isBusy && field.onChange(starValue)}
                        />
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="quote"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Review / Quote</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Write the review here..." rows={5} {...field} disabled={isBusy} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* Video Management Section (Tabbed) */}
            <div className="space-y-3 pt-2 border-t">
              <FormLabel className="flex items-center text-base pt-4">
                <Video className="w-5 h-5 mr-2 text-primary" /> Video Management
              </FormLabel>
              
              {/* Status/Clear for currently selected local file */}
              {isNewFileSelected ? (
                <div className="flex items-center justify-between p-3 border rounded-md bg-secondary">
                  <p className="text-sm font-medium flex items-center">
                    <Upload className="w-4 h-4 mr-2 text-primary" /> New file selected: {videoFile!.name}
                  </p>
                  <Button 
                    type="button" 
                    variant="destructive" 
                    className="flex-shrink-0 h-8 px-2 text-xs" 
                    onClick={() => setVideoFile(null)}
                    disabled={isBusy}
                  >
                    <X className="w-3 h-3 mr-1" /> Clear File
                  </Button>
                </div>
              ) : isVideoAttached ? (
                <div className="flex items-center justify-between p-3 border rounded-md bg-secondary">
                  <p className="text-sm font-medium flex items-center">
                    <Check className="w-4 h-4 mr-2 text-green-600" /> Video attached.
                  </p>
                  <Button 
                    type="button" 
                    variant="destructive" 
                    className="flex-shrink-0 h-8 px-2 text-xs" 
                    onClick={handleRemoveVideo}
                    disabled={isBusy}
                  >
                    <X className="w-3 h-3 mr-1" /> Delete Video
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No video currently attached.</p>
              )}

              {/* Tabs for Upload vs URL */}
              <Tabs value={videoTab} onValueChange={(v) => setVideoTab(v as 'upload' | 'url')}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="upload" disabled={isBusy || isNewFileSelected}>
                    <Upload className="w-4 h-4 mr-2" /> Upload File
                  </TabsTrigger>
                  <TabsTrigger value="url" disabled={isBusy || isNewFileSelected}>
                    <Video className="w-4 h-4 mr-2" /> Enter URL
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="upload" className="pt-4">
                  <FormItem>
                    <FormLabel>Select Video File (Max 50MB)</FormLabel>
                    <FormControl>
                      <Input 
                        type="file" 
                        ref={videoInputRef}
                        accept="video/*"
                        onChange={handleVideoFileChange}
                        disabled={isBusy}
                        className="flex-grow"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                </TabsContent>
                
                <TabsContent value="url" className="pt-4">
                  <FormField
                    control={form.control}
                    name="video_url"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Video URL (YouTube or Direct Link)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., https://www.youtube.com/watch?v=..." 
                            {...field} 
                            disabled={isBusy || isNewFileSelected}
                            // If a new file is selected, visually clear the input
                            value={isNewFileSelected ? '' : field.value}
                            onChange={(e) => {
                                // When manually typing a URL, clear any local file selection
                                setVideoFile(null);
                                field.onChange(e);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </TabsContent>
              </Tabs>
            </div>

            <Button type="submit" className="w-full h-12 text-lg" disabled={isBusy || !form.formState.isDirty}>
              {isBusy ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : (
                <>
                  <Pencil className="mr-2 h-4 w-4" /> Save Changes
                </>
              )}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default EditTestimonialModal;