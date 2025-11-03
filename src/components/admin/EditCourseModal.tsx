import React, { useState, useEffect } from 'react';
import { Pencil, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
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
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUpdateCourse } from '@/hooks/use-courses';
import { Tables } from '@/integrations/supabase/database.types';
import ThumbnailUpload from './ThumbnailUpload';
import { useQueryClient } from '@tanstack/react-query';
import { showSuccess } from '@/utils/toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LessonManager from './LessonManager';
import { Checkbox } from '@/components/ui/checkbox'; // New import

type Course = Tables<'courses'>;

// --- Form Schema ---
const courseFormSchema = z.object({
  title: z.string().min(5, { message: "Title must be at least 5 characters." }),
  description: z.string().min(10, { message: "Description must be at least 10 characters." }),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/, { message: "Invalid price format (e.g., 99.99 or 0)." }),
  duration: z.string().min(2, { message: "Duration is required (e.g., '5 hours')." }),
  thumbnail_url: z.string().url().optional().or(z.literal('')), 
  is_free: z.boolean().default(false), // New field
});

type CourseFormValues = z.infer<typeof courseFormSchema>;

interface EditCourseModalProps {
  course: Course;
}

const EditCourseModal: React.FC<EditCourseModalProps> = ({ course }) => {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { mutate: updateCourse, isPending } = useUpdateCourse();

  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      title: course.title,
      description: course.description || "",
      price: course.price.toFixed(2),
      duration: course.duration || "",
      thumbnail_url: course.thumbnail_url || "",
      is_free: course.is_free, // Initialize with existing value
    },
    // Use values property to ensure form updates when course prop changes
    values: {
      title: course.title,
      description: course.description || "",
      price: course.price.toFixed(2),
      duration: course.duration || "",
      thumbnail_url: course.thumbnail_url || "",
      is_free: course.is_free,
    }
  });

  // Reset form state when modal opens
  useEffect(() => {
    if (open) {
      form.reset({
        title: course.title,
        description: course.description || "",
        price: course.price.toFixed(2),
        duration: course.duration || "",
        thumbnail_url: course.thumbnail_url || "",
        is_free: course.is_free,
      });
    }
  }, [open, course, form]);

  const onSubmit = (values: CourseFormValues) => {
    const updatedCourse = {
      id: course.id,
      title: values.title,
      description: values.description,
      price: parseFloat(values.price),
      duration: values.duration,
      thumbnail_url: values.thumbnail_url || null,
      is_free: values.is_free, // Include is_free status
    };

    updateCourse(updatedCourse, {
      onSuccess: () => {
        // Manual success handling
        queryClient.invalidateQueries({ queryKey: ['courses'] });
        showSuccess("Course updated successfully!");
        setOpen(false);
      }
    });
  };
  
  const currentThumbnailUrl = form.watch('thumbnail_url');

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" className="ml-2">
          <Pencil className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>Edit Course: {course.title}</DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="details" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="details">Course Details</TabsTrigger>
            <TabsTrigger value="lessons">Manage Lessons</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="pt-4">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input placeholder="Forex Trading Fundamentals" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea placeholder="A brief summary of the course content." rows={3} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price (USD)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" placeholder="99.99" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="duration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Total Duration</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 10 hours" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="is_free"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          disabled={isPending}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>
                          Free Course
                        </FormLabel>
                        <p className="text-xs text-muted-foreground">
                          If checked, enrollment is free and payment is skipped.
                        </p>
                      </div>
                    </FormItem>
                  )}
                />

                {/* Hidden field for thumbnail_url, managed by ThumbnailUpload */}
                <FormField
                  control={form.control}
                  name="thumbnail_url"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input type="hidden" {...field} className="hidden" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <ThumbnailUpload
                  courseId={course.id}
                  currentUrl={currentThumbnailUrl || null}
                  disabled={isPending}
                  onUploadSuccess={(url) => form.setValue('thumbnail_url', url, { shouldDirty: true })}
                  onRemoveSuccess={() => form.setValue('thumbnail_url', '', { shouldDirty: true })}
                />

                <Button type="submit" className="w-full" disabled={isPending || !form.formState.isDirty}>
                  {isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    "Save Course Details"
                  )}
                </Button>
              </form>
            </Form>
          </TabsContent>
          
          <TabsContent value="lessons" className="pt-4">
            <LessonManager courseId={course.id} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default EditCourseModal;