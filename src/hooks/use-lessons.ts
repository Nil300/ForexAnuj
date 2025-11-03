import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/supabase";
import { TablesInsert, Tables, TablesUpdate } from "@/integrations/supabase/database.types";
import { showError, showSuccess } from "@/utils/toast";

export type Lesson = Tables<'lessons'>;
type NewLesson = TablesInsert<'lessons'>;
type UpdateLesson = TablesUpdate<'lessons'> & { id: string };

const LESSON_QUERY_KEY = ['lessons'];

// Fetch all lessons for a specific course
const fetchLessons = async (courseId: string): Promise<Lesson[]> => {
  const { data, error } = await supabase
    .from('lessons')
    .select('*')
    .eq('course_id', courseId)
    .order('order_index', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }
  return data;
};

export const useLessons = (courseId: string) => {
  return useQuery<Lesson[], Error>({
    queryKey: [...LESSON_QUERY_KEY, courseId],
    queryFn: () => fetchLessons(courseId),
    enabled: !!courseId,
  });
};

// Add a new lesson
const addLesson = async (lesson: NewLesson): Promise<Lesson> => {
  const { data, error } = await supabase
    .from('lessons')
    .insert(lesson)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return data;
};

export const useAddLesson = () => {
  const queryClient = useQueryClient();
  return useMutation<Lesson, Error, NewLesson>({
    mutationFn: addLesson,
    onSuccess: (newLesson) => {
      // Invalidate lessons for the specific course
      queryClient.invalidateQueries({ queryKey: [...LESSON_QUERY_KEY, newLesson.course_id] });
      showSuccess("Lesson added successfully!");
    },
    onError: (error) => {
      showError(`Failed to add lesson: ${error.message}`);
    },
  });
};

// Update an existing lesson
const updateLesson = async ({ id, ...updates }: UpdateLesson): Promise<Lesson> => {
  const { data, error } = await supabase
    .from('lessons')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return data;
};

export const useUpdateLesson = () => {
  const queryClient = useQueryClient();
  return useMutation<Lesson, Error, UpdateLesson>({
    mutationFn: updateLesson,
    onSuccess: (updatedLesson) => {
      queryClient.invalidateQueries({ queryKey: [...LESSON_QUERY_KEY, updatedLesson.course_id] });
      showSuccess("Lesson updated successfully!");
    },
    onError: (error) => {
      showError(`Failed to update lesson: ${error.message}`);
    },
  });
};

// Delete a lesson
const deleteLesson = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('lessons')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
};

export const useDeleteLesson = () => {
  const queryClient = useQueryClient();
  return useMutation<void, Error, { id: string, courseId: string }>({
    mutationFn: ({ id }) => deleteLesson(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...LESSON_QUERY_KEY, variables.courseId] });
      showSuccess("Lesson deleted successfully!");
    },
    onError: (error) => {
      showError(`Failed to delete lesson: ${error.message}`);
    },
  });
};