import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, DollarSign, Clock, Loader2, Image, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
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
import { useCourses, useAddCourse, useUpdateCourse } from "@/hooks/use-courses";
import { TablesInsert } from "@/integrations/supabase/database.types";
import { useQueryClient } from "@tanstack/react-query";
import DeleteCourseButton from "@/components/admin/DeleteCourseButton";
import EditCourseModal from "@/components/admin/EditCourseModal";
import { supabase } from "@/integrations/supabase/supabase";
import { showError, showSuccess } from "@/utils/toast";
import { Checkbox } from "@/components/ui/checkbox"; // New import

// --- Constants ---
const THUMBNAIL_BUCKET = 'course-thumbnails';
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB limit

// --- Form Schema ---
const courseFormSchema = z.object({
  title: z.string().min(5, { message: "Title must be at least 5 characters." }),
  description: z.string().min(10, { message: "Description must be at least 10 characters." }),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/, { message: "Invalid price format (e.g., 99.99 or 0)." }),
  duration: z.string().min(2, { message: "Duration is required (e.g., '5 hours')." }),
  is_free: z.boolean().default(false), // New field
});

type CourseFormValues = z.infer<typeof courseFormSchema>;

// --- Course Form Component ---
const AddCourseForm: React.FC = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: addCourse, isPending: isAdding } = useAddCourse();
  const { mutateAsync: updateCourse, isPending: isUpdating } = useUpdateCourse();
  
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const isBusy = isAdding || isUpdating || isUploading;

  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      title: "",
      description: "",
      price: "0.00",
      duration: "",
      is_free: false, // Default to paid
    },
  });
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > MAX_FILE_SIZE) {
        showError("File size must be less than 2MB.");
        setThumbnailFile(null);
        event.target.value = '';
        return;
      }
      setThumbnailFile(file);
    } else {
      setThumbnailFile(null);
    }
  };

  const uploadThumbnail = async (courseId: string, file: File): Promise<string | null> => {
    setIsUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      // Use course ID for file path to ensure uniqueness per course
      const filePath = `${courseId}/thumbnail.${fileExt}`; 

      // 1. Upload file to storage
      const { error: uploadError } = await supabase.storage
        .from(THUMBNAIL_BUCKET)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (uploadError) throw uploadError;

      // 2. Get public URL
      const { data: publicUrlData } = supabase.storage
        .from(THUMBNAIL_BUCKET)
        .getPublicUrl(filePath);
      
      return publicUrlData.publicUrl;

    } catch (error) {
      showError("Thumbnail upload failed: " + (error as Error).message);
      return null;
    } finally {
      setIsUploading(false);
    }
  };


  const onSubmit = async (values: CourseFormValues) => {
    // 1. Create the course entry (without thumbnail URL initially)
    const newCourseData: TablesInsert<'courses'> = {
      title: values.title,
      description: values.description,
      price: parseFloat(values.price),
      duration: values.duration,
      thumbnail_url: null, // Start with null
      is_free: values.is_free, // Include is_free status
    };

    try {
      // Step 1: Add the course to get the ID
      const createdCourse = await addCourse(newCourseData);
      
      let finalThumbnailUrl = null;

      // Step 2: If a thumbnail file was selected, upload it
      if (thumbnailFile) {
        finalThumbnailUrl = await uploadThumbnail(createdCourse.id, thumbnailFile);
      }

      // Step 3: If upload was successful, update the course with the URL
      if (finalThumbnailUrl) {
        await updateCourse({
          id: createdCourse.id,
          thumbnail_url: finalThumbnailUrl,
        });
      }
      
      // Step 4: Final success handling
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      showSuccess("Course published successfully! Remember to add lessons.");
      
      // Reset form state
      form.reset();
      setThumbnailFile(null);

    } catch (error) {
      // The mutation hooks already handle showing errors for DB operations.
      console.error("Course creation failed:", error);
    }
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Plus className="w-5 h-5 mr-2" /> Add New Course
        </CardTitle>
        <CardDescription>Fill in the details to create a new course structure.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Forex Trading Fundamentals" {...field} disabled={isBusy} />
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
                    <Textarea placeholder="A brief summary of the course content." rows={3} {...field} disabled={isBusy} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price (USD)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="99.99" {...field} disabled={isBusy} />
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
                      <Input placeholder="e.g., 10 hours" {...field} disabled={isBusy} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="is_free"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-start space-x-3 space-y-0 rounded-md border p-4 mt-6">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={isBusy}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>
                        Free Course
                      </FormLabel>
                      <p className="text-xs text-muted-foreground">
                        If checked, price is ignored and enrollment is free.
                      </p>
                    </div>
                  </FormItem>
                )}
              />
            </div>
            
            {/* Thumbnail Upload Field */}
            <FormItem>
              <FormLabel className="flex items-center">
                <Image className="w-4 h-4 mr-2 text-primary" /> Custom Thumbnail (Optional, Max 2MB)
              </FormLabel>
              <FormControl>
                <div className="flex items-center space-x-2">
                  <Input 
                    type="file" 
                    accept="image/png, image/jpeg"
                    onChange={handleFileChange}
                    disabled={isBusy}
                    className="flex-grow"
                  />
                  {thumbnailFile && (
                    <Button 
                      variant="destructive" 
                      size="icon" 
                      type="button"
                      onClick={() => setThumbnailFile(null)}
                      disabled={isBusy}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </FormControl>
              <FormMessage />
              {thumbnailFile && (
                <p className="text-xs text-muted-foreground">File selected: {thumbnailFile.name}</p>
              )}
            </FormItem>

            <Button type="submit" className="w-full" disabled={isBusy}>
              {isBusy ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                "Publish Course"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

// --- Course List Component ---
const CourseList = () => {
  const { data: courses, isLoading, isError, error } = useCourses();

  if (isLoading) {
    return <div className="text-center py-10"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /> <p>Loading courses...</p></div>;
  }

  if (isError) {
    return <div className="text-center py-10 text-destructive">Error loading courses: {error.message}</div>;
  }

  if (!courses || courses.length === 0) {
    return <div className="text-center py-10 text-muted-foreground">No courses found. Add one above!</div>;
  }

  return (
    <div className="space-y-4">
      {courses.map((course) => (
        <Card key={course.id} className="flex justify-between items-center p-4">
          <div className="flex-grow">
            <h3 className="text-lg font-semibold">{course.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-1">{course.description}</p>
            <div className="flex space-x-4 text-xs mt-1 text-secondary-foreground">
              <span className="flex items-center"><Clock className="w-3 h-3 mr-1" /> {course.duration}</span>
              <span className="flex items-center"><DollarSign className="w-3 h-3 mr-1" /> 
                {course.is_free ? "FREE" : `$${course.price.toFixed(2)}`}
              </span>
              <Link to={`/courses/${course.id}`} className="flex items-center hover:underline text-primary">
                View Lessons
              </Link>
            </div>
          </div>
          <div className="flex items-center space-x-2 ml-4">
            <EditCourseModal course={course} />
            <DeleteCourseButton courseId={course.id} courseTitle={course.title} />
          </div>
        </Card>
      ))}
    </div>
  );
};


// --- Main Course Manager Page ---
const CourseManager = () => {
  // Removed handleCourseAdded and prop passing, relying on local invalidation in AddCourseForm

  return (
    <div className="container px-4 md:px-8 py-12">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-primary mb-2">Course Manager</h1>
          <p className="text-xl text-muted-foreground">
            Create, edit, and manage courses and their lessons.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/admin">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Admin Panel
          </Link>
        </Button>
      </header>

      <AddCourseForm />
      
      <Separator className="my-8" />

      <h2 className="text-3xl font-bold mb-6">Existing Courses</h2>
      <CourseList />
    </div>
  );
};

export default CourseManager;