import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/supabase";
import { TablesInsert, Tables, TablesUpdate } from "@/integrations/supabase/database.types"; // Added TablesUpdate
import { showError, showSuccess } from "@/utils/toast";

type Course = Tables<'courses'>;
type NewCourse = TablesInsert<'courses'>;
type UpdateCourse = TablesUpdate<'courses'> & { id: string }; // Ensure ID is present for updates

const COURSE_QUERY_KEY = ['courses'];

// Fetch all courses
const fetchCourses = async (): Promise<Course[]> => {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }
  return data;
};

export const useCourses = () => {
  return useQuery<Course[], Error>({
    queryKey: COURSE_QUERY_KEY,
    queryFn: fetchCourses,
  });
};

// Add a new course
const addCourse = async (course: NewCourse): Promise<Course> => {
  const { data, error } = await supabase
    .from('courses')
    .insert(course)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return data;
};

export const useAddCourse = () => {
  // Removed default onSuccess handler to allow manual control in CourseManager
  return useMutation<Course, Error, NewCourse>({
    mutationFn: addCourse,
    onError: (error) => {
      showError(`Failed to add course: ${error.message}`);
    },
  });
};

// Update an existing course
const updateCourse = async ({ id, ...updates }: UpdateCourse): Promise<Course> => {
  const { data, error } = await supabase
    .from('courses')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return data;
};

export const useUpdateCourse = () => {
  // Removed default onSuccess handler to allow manual control in EditCourseModal/CourseManager
  return useMutation<Course, Error, UpdateCourse>({
    mutationFn: updateCourse,
    onError: (error) => {
      showError(`Failed to update course: ${error.message}`);
    },
  });
};

// Delete a course
const deleteCourse = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('courses')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
};

export const useDeleteCourse = () => {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: deleteCourse,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: COURSE_QUERY_KEY });
      showSuccess("Course deleted successfully!");
    },
    onError: (error) => {
      showError(`Failed to delete course: ${error.message}`);
    },
  });
};