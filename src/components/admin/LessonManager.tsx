import React, { useState, useEffect } from 'react';
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Video, Clock, Trash2, Pencil, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useLessons, useAddLesson, useUpdateLesson, useDeleteLesson, Lesson } from '@/hooks/use-lessons';
import { showError } from '@/utils/toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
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

// --- Form Schema ---
const lessonFormSchema = z.object({
  title: z.string().min(5, { message: "Title must be at least 5 characters." }),
  // Expecting a URL now (YouTube or direct video link)
  video_url: z.string().url({ message: "Must be a valid video URL (e.g., YouTube link or direct file link)." }),
  duration: z.string().min(2, { message: "Duration is required (e.g., '15 min')." }).optional().or(z.literal('')),
  order_index: z.number().min(1, { message: "Order must be 1 or greater." }),
});

type LessonFormValues = z.infer<typeof lessonFormSchema>;

interface LessonFormProps {
  courseId: string;
  lesson?: Lesson; // Optional for editing
  onClose: () => void;
  defaultOrder: number;
}

const LessonForm: React.FC<LessonFormProps> = ({ courseId, lesson, onClose, defaultOrder }) => {
  const isEdit = !!lesson;
  const { mutate: addLesson, isPending: isAdding } = useAddLesson();
  const { mutate: updateLesson, isPending: isUpdating } = useUpdateLesson();
  const isBusy = isAdding || isUpdating;

  const form = useForm<LessonFormValues>({
    resolver: zodResolver(lessonFormSchema),
    defaultValues: {
      title: lesson?.title || "",
      video_url: lesson?.video_url || "",
      duration: lesson?.duration || "",
      order_index: lesson?.order_index || defaultOrder,
    },
  });

  const onSubmit = (values: LessonFormValues) => {
    // Construct the payload explicitly ensuring all required fields for NewLesson are present
    const payload = {
      course_id: courseId,
      title: values.title,
      video_url: values.video_url, // This is now the YouTube URL or direct link
      order_index: values.order_index,
      duration: values.duration || null, // duration is optional in DB, so null is fine
    };

    if (isEdit) {
      // For update, we spread the payload and include the ID
      updateLesson({ id: lesson.id, ...payload }, {
        onSuccess: onClose,
      });
    } else {
      // For insert, the payload matches NewLesson (TablesInsert<'lessons'>)
      addLesson(payload, {
        onSuccess: onClose,
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Lesson Title</FormLabel>
              <FormControl>
                <Input placeholder="Introduction to Candlesticks" {...field} disabled={isBusy} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="video_url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Video URL (YouTube or Direct Link)</FormLabel>
              <FormControl>
                <Input placeholder="e.g., https://www.youtube.com/watch?v=... or https://supabase.co/storage/..." {...field} disabled={isBusy} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="duration"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Duration (e.g., 15 min)</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., 15 min" {...field} disabled={isBusy} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="order_index"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Order Index</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    {...field} 
                    onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    disabled={isBusy} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Button type="submit" className="w-full" disabled={isBusy}>
          {isBusy ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : isEdit ? (
            "Save Lesson Changes"
          ) : (
            "Add Lesson"
          )}
        </Button>
      </form>
    </Form>
  );
};

interface LessonManagerProps {
  courseId: string;
}

const LessonManager: React.FC<LessonManagerProps> = ({ courseId }) => {
  const { data: lessons, isLoading, isError, error } = useLessons(courseId);
  const { mutate: deleteLesson, isPending: isDeleting } = useDeleteLesson();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [lessonToEdit, setLessonToEdit] = useState<Lesson | undefined>(undefined);

  const handleDelete = (id: string) => {
    deleteLesson({ id, courseId });
  };

  const handleOpenModal = (lesson?: Lesson) => {
    setLessonToEdit(lesson);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setLessonToEdit(undefined);
  };

  const nextOrderIndex = lessons ? lessons.length + 1 : 1;

  if (isLoading) {
    return <div className="text-center py-4"><Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" /></div>;
  }

  if (isError) {
    return <div className="text-destructive">Error loading lessons: {error.message}</div>;
  }

  return (
    <Card className="mt-6">
      <CardContent className="pt-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Lessons</h3>
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button size="sm" onClick={() => handleOpenModal()}>
                <Plus className="w-4 h-4 mr-2" /> Add New Lesson
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>{lessonToEdit ? 'Edit Lesson' : 'Add New Lesson'}</DialogTitle>
              </DialogHeader>
              <LessonForm 
                courseId={courseId} 
                lesson={lessonToEdit} 
                onClose={handleCloseModal} 
                defaultOrder={nextOrderIndex}
              />
            </DialogContent>
          </Dialog>
        </div>

        {lessons && lessons.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">#</TableHead>
                <TableHead>Title</TableHead>
                <TableHead className="w-[100px]">Duration</TableHead>
                <TableHead className="text-right w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lessons.map((lesson) => (
                <TableRow key={lesson.id}>
                  <TableCell className="font-medium">{lesson.order_index}</TableCell>
                  <TableCell>{lesson.title}</TableCell>
                  <TableCell>{lesson.duration || 'N/A'}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenModal(lesson)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" disabled={isDeleting}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete lesson: <span className="font-semibold">"{lesson.title}"</span>? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDelete(lesson.id)} 
                              disabled={isDeleting}
                              className="bg-destructive hover:bg-destructive/90"
                            >
                              {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Delete"}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="text-muted-foreground text-center py-4">No lessons added yet. Click "Add New Lesson" to start.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default LessonManager;