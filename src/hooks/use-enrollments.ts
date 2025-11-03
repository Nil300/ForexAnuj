import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/supabase";
import { Tables, TablesInsert } from "@/integrations/supabase/database.types";
import { showError, showSuccess } from "@/utils/toast";
import { useSession } from "@/components/auth/SessionContextProvider";

export type Enrollment = Tables<'enrollments'>;
type NewEnrollment = TablesInsert<'enrollments'>;

const ENROLLMENT_QUERY_KEY = ['enrollments'];

// Fetch all enrollments for the current user
const fetchEnrollments = async (userId: string): Promise<Enrollment[]> => {
  const { data, error } = await supabase
    .from('enrollments')
    .select('*')
    .eq('user_id', userId);

  if (error) {
    throw new Error(error.message);
  }
  return data;
};

export const useEnrollments = () => {
  const { user, isLoading: isSessionLoading } = useSession();
  const userId = user?.id;

  return useQuery<Enrollment[], Error>({
    queryKey: ENROLLMENT_QUERY_KEY,
    queryFn: () => {
      if (!userId) {
        throw new Error("User ID is required to fetch enrollments.");
      }
      return fetchEnrollments(userId);
    },
    enabled: !!userId && !isSessionLoading,
  });
};

// Check if a user is enrolled in a specific course
export const useIsEnrolled = (courseId: string) => {
  const { data: enrollments, isLoading, refetch } = useEnrollments();
  
  const isEnrolled = enrollments?.some(e => e.course_id === courseId) ?? false;

  return { isEnrolled, isLoading, refetch };
};

// Enroll in a course (used for free courses or after payment)
const enrollInCourse = async (enrollment: NewEnrollment): Promise<Enrollment> => {
  const { data, error } = await supabase
    .from('enrollments')
    .insert(enrollment)
    .select()
    .single();

  if (error) {
    // Handle unique constraint violation gracefully
    if (error.code === '23505') {
        throw new Error("You are already enrolled in this course.");
    }
    throw new Error(error.message);
  }
  return data;
};

export const useEnrollInCourse = () => {
  const queryClient = useQueryClient();
  return useMutation<Enrollment, Error, { courseId: string, userId: string }>({
    mutationFn: ({ courseId, userId }) => enrollInCourse({ course_id: courseId, user_id: userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ENROLLMENT_QUERY_KEY });
      showSuccess("Successfully enrolled in the course!");
    },
    onError: (error) => {
      showError(`Enrollment failed: ${error.message}`);
    },
  });
};