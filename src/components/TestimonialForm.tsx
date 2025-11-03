import React, { useState, useRef } from 'react';
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send, Star, Video, Upload, Camera } from 'lucide-react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSession } from './auth/SessionContextProvider';
import { useProfile, Profile } from '@/hooks/use-profile';
import { useSubmitTestimonial, uploadTestimonialVideo } from '@/hooks/use-testimonials';
import { cn } from '@/lib/utils';
import { showError } from '@/utils/toast';
import VideoRecorder from './VideoRecorder';

const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB limit

const testimonialFormSchema = z.object({
  name: z.string().min(2, { message: "Name is required." }),
  title: z.string().optional(),
  quote: z.string().min(20, { message: "Review must be at least 20 characters." }),
  rating: z.number().min(1).max(5),
});

type TestimonialFormValues = z.infer<typeof testimonialFormSchema>;

interface TestimonialFormProps {
  onSubmissionSuccess: () => void;
}

const TestimonialForm: React.FC<TestimonialFormProps> = ({ onSubmissionSuccess }) => {
  const { user } = useSession();
  const { data: profile } = useProfile() as { data: Profile | undefined };
  const { mutateAsync: submitTestimonial, isPending: isSubmitting } = useSubmitTestimonial();
  
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [videoSource, setVideoSource] = useState<'upload' | 'record'>('upload');
  
  const videoInputRef = useRef<HTMLInputElement>(null);

  const defaultName = profile?.first_name && profile?.last_name 
    ? `${profile.first_name} ${profile.last_name}` 
    : profile?.first_name || user?.email?.split('@')[0] || '';

  const form = useForm<TestimonialFormValues>({
    resolver: zodResolver(testimonialFormSchema),
    defaultValues: {
      name: defaultName,
      title: profile?.role === 'admin' ? 'Admin' : 'Student', // Default title
      quote: "",
      rating: 5,
    },
  });

  const isBusy = isSubmitting || isUploadingVideo;

  const handleVideoFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > MAX_VIDEO_SIZE) {
        showError("Video file size must be less than 50MB.");
        setVideoFile(null);
        event.target.value = '';
        return;
      }
      // Basic check for video type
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
  
  const handleVideoRecorded = (file: File) => {
    setVideoFile(file);
    // Clear file input if it was previously used
    if (videoInputRef.current) videoInputRef.current.value = '';
  };
  
  const handleClearVideo = () => {
    setVideoFile(null);
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  const onSubmit = async (values: TestimonialFormValues) => {
    if (!user) {
      showError("You must be logged in to submit a testimonial.");
      return;
    }

    let videoUrl: string | null = null;

    if (videoFile) {
      setIsUploadingVideo(true);
      try {
        videoUrl = await uploadTestimonialVideo(user.id, videoFile);
      } catch (error) {
        // The upload utility already shows the error toast.
        setIsUploadingVideo(false);
        return; // STOP submission if video upload fails
      } finally {
        setIsUploadingVideo(false);
      }
    }

    const newTestimonial = {
      user_id: user.id,
      name: values.name,
      title: values.title || null,
      quote: values.quote,
      rating: values.rating,
      video_url: videoUrl,
      is_approved: false, // Must be approved by admin
    };

    await submitTestimonial(newTestimonial);
    onSubmissionSuccess();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Your Name</FormLabel>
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
                <FormLabel>Your Title/Role (Optional)</FormLabel>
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
              <FormLabel>Your Review / Quote</FormLabel>
              <FormControl>
                <Textarea placeholder="Write your honest review here..." rows={5} {...field} disabled={isBusy} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        {/* Video Submission Section */}
        <div className="space-y-3 pt-2">
          <FormLabel className="flex items-center text-base">
            <Video className="w-5 h-5 mr-2 text-primary" /> Video Testimonial (Optional, Max 50MB)
          </FormLabel>
          
          {videoFile ? (
            <div className="flex items-center justify-between p-3 border rounded-md bg-secondary">
              <p className="text-sm font-medium truncate">{videoFile.name}</p>
              <Button 
                type="button" 
                variant="destructive" 
                size="sm" 
                onClick={handleClearVideo}
                disabled={isBusy}
              >
                Clear Video
              </Button>
            </div>
          ) : (
            <Tabs value={videoSource} onValueChange={(v) => setVideoSource(v as 'upload' | 'record')}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="upload" disabled={isBusy}>
                  <Upload className="w-4 h-4 mr-2" /> Upload File
                </TabsTrigger>
                <TabsTrigger value="record" disabled={isBusy}>
                  <Camera className="w-4 h-4 mr-2" /> Record Live
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upload" className="pt-4">
                <FormItem>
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
                  <p className="text-xs text-muted-foreground mt-1">Select a video file from your device (Max 50MB).</p>
                </FormItem>
              </TabsContent>
              
              <TabsContent value="record" className="pt-4">
                <VideoRecorder 
                  onVideoRecorded={handleVideoRecorded}
                  onClear={handleClearVideo}
                  disabled={isBusy}
                />
              </TabsContent>
            </Tabs>
          )}
        </div>

        <Button type="submit" className="w-full h-12 text-lg" disabled={isBusy || !form.formState.isDirty}>
          {isBusy ? (
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          ) : (
            <>
              <Send className="mr-2 h-4 w-4" /> Submit Testimonial
            </>
          )}
        </Button>
      </form>
    </Form>
  );
};

export default TestimonialForm;