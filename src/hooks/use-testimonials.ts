import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/supabase";
import { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/database.types"; // Added TablesUpdate
import { showError, showSuccess } from "@/utils/toast";
import { useSession } from "@/components/auth/SessionContextProvider"; // Import useSession

export type Testimonial = Tables<'testimonials'>;
type NewTestimonial = TablesInsert<'testimonials'>;
type UpdateTestimonial = TablesUpdate<'testimonials'> & { id: string }; // Define update type

const TESTIMONIAL_QUERY_KEY = ['testimonials'];
const PENDING_TESTIMONIAL_QUERY_KEY = ['pending-testimonial'];
const ADMIN_PENDING_TESTIMONIALS_KEY = ['admin-pending-testimonials']; // New key for admin list
const TESTIMONIAL_BUCKET = 'testimonial-videos';

// --- Fetching Hooks ---

// Fetch all approved testimonials (Public view)
const fetchApprovedTestimonials = async (): Promise<Testimonial[]> => {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('is_approved', true)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }
  return data;
};

export const useApprovedTestimonials = () => {
  return useQuery<Testimonial[], Error>({
    queryKey: TESTIMONIAL_QUERY_KEY,
    queryFn: fetchApprovedTestimonials,
  });
};

// Fetch the current user's pending testimonial (User view)
const fetchPendingTestimonial = async (userId: string): Promise<Testimonial | null> => {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('user_id', userId)
    .eq('is_approved', false)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  return data;
};

export const usePendingTestimonial = () => {
  const { user, isLoading: isSessionLoading } = useSession();
  const userId = user?.id;

  return useQuery<Testimonial | null, Error>({
    queryKey: PENDING_TESTIMONIAL_QUERY_KEY,
    queryFn: () => {
      if (!userId) return null;
      return fetchPendingTestimonial(userId);
    },
    enabled: !!userId && !isSessionLoading,
  });
};

// Fetch all unapproved testimonials (Admin view)
const fetchAdminPendingTestimonials = async (): Promise<Testimonial[]> => {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('is_approved', false)
    .order('created_at', { ascending: true });

  if (error) {
    // NOTE: Admin RLS policy must allow SELECT on unapproved testimonials
    throw new Error(error.message);
  }
  return data;
};

export const useAdminPendingTestimonials = () => {
  return useQuery<Testimonial[], Error>({
    queryKey: ADMIN_PENDING_TESTIMONIALS_KEY,
    queryFn: fetchAdminPendingTestimonials,
  });
};


// --- Submission & Management Hooks ---

// Upload video file to storage
export const uploadTestimonialVideo = async (userId: string, file: File): Promise<string> => {
  const fileExt = file.name.split('.').pop();
  // Path: userId/timestamp.ext
  const filePath = `${userId}/${Date.now()}.${fileExt}`; 

  console.log(`Attempting to upload video to path: ${filePath} with type: ${file.type}`);

  const { error: uploadError } = await supabase.storage
    .from(TESTIMONIAL_BUCKET)
    .upload(filePath, file, { // 'file' is the Blob/File object
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    console.error("Supabase Storage Upload Error:", uploadError);
    throw new Error(`Video upload failed: ${uploadError.message}`);
  }

  const { data: publicUrlData } = supabase.storage
    .from(TESTIMONIAL_BUCKET)
    .getPublicUrl(filePath);
  
  console.log("Video uploaded successfully. Public URL:", publicUrlData.publicUrl);
  return publicUrlData.publicUrl;
};

// Submit testimonial data to database
const submitTestimonial = async (testimonial: NewTestimonial): Promise<Testimonial> => {
  const { data, error } = await supabase
    .from('testimonials')
    .insert(testimonial)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return data;
};

export const useSubmitTestimonial = () => {
  const queryClient = useQueryClient();
  return useMutation<Testimonial, Error, NewTestimonial>({
    mutationFn: submitTestimonial,
    onSuccess: () => {
      // Invalidate all relevant lists
      queryClient.invalidateQueries({ queryKey: TESTIMONIAL_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: PENDING_TESTIMONIAL_QUERY_KEY });
      // Also invalidate the admin list
      queryClient.invalidateQueries({ queryKey: ADMIN_PENDING_TESTIMONIALS_KEY });
      showSuccess("Testimonial submitted! It will appear on the page after admin review.");
    },
    onError: (error) => {
      showError(`Failed to submit testimonial: ${error.message}`);
    },
  });
};

// Update testimonial (used for approval/rejection)
const updateTestimonial = async ({ id, ...updates }: UpdateTestimonial): Promise<Testimonial> => {
  const { data, error } = await supabase
    .from('testimonials')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return data;
};

export const useUpdateTestimonial = () => {
  const queryClient = useQueryClient();
  return useMutation<Testimonial, Error, UpdateTestimonial>({
    mutationFn: updateTestimonial,
    onSuccess: (updatedTestimonial) => {
      // Invalidate all relevant lists
      queryClient.invalidateQueries({ queryKey: TESTIMONIAL_QUERY_KEY }); // Public list
      queryClient.invalidateQueries({ queryKey: PENDING_TESTIMONIAL_QUERY_KEY }); // User's pending status
      queryClient.invalidateQueries({ queryKey: ADMIN_PENDING_TESTIMONIALS_KEY }); // Admin list
      
      if (updatedTestimonial.is_approved) {
        showSuccess("Testimonial approved and published!");
      } else {
        showSuccess("Testimonial updated/rejected successfully.");
      }
    },
    onError: (error) => {
      showError(`Failed to update testimonial: ${error.message}`);
    },
  });
};

// Delete testimonial permanently
const deleteTestimonial = async (id: string): Promise<void> => {
  // 1. Fetch the testimonial to get the video URL
  const { data: testimonial, error: fetchError } = await supabase
    .from('testimonials')
    .select('video_url')
    .eq('id', id)
    .single();

  if (fetchError) {
    throw new Error(`Failed to fetch testimonial for deletion: ${fetchError.message}`);
  }

  // 2. If a video URL exists, attempt to delete the file from storage
  if (testimonial?.video_url) {
    try {
      const url = testimonial.video_url;
      
      // Robust path extraction: Find the index of the bucket name in the URL path
      const path = new URL(url).pathname;
      const pathSegments = path.split('/');
      
      // The path in storage starts after 'storage/v1/object/public/[bucket_name]/'
      // We look for the segment immediately following the bucket name
      const bucketIndex = pathSegments.indexOf(TESTIMONIAL_BUCKET);
      
      let pathInStorage: string | null = null;

      if (bucketIndex !== -1 && bucketIndex < pathSegments.length - 1) {
          // Path in storage is everything after the bucket name, joined and decoded
          pathInStorage = pathSegments.slice(bucketIndex + 1).map(decodeURIComponent).join('/');
      }

      if (pathInStorage) {
        console.log(`Attempting to delete video file: ${pathInStorage}`);
        const { error: deleteStorageError } = await supabase.storage
          .from(TESTIMONIAL_BUCKET)
          .remove([pathInStorage]);

        if (deleteStorageError && deleteStorageError.message !== 'The resource was not found') {
          // Log error but don't block DB deletion if storage fails
          console.error("Failed to delete video from storage:", deleteStorageError);
        }
      }
    } catch (e) {
      console.error("Error during storage deletion attempt:", e);
      // Continue to delete the DB record even if storage deletion fails
    }
  }

  // 3. Delete the testimonial record from the database
  const { error: deleteDbError } = await supabase
    .from('testimonials')
    .delete()
    .eq('id', id);

  if (deleteDbError) {
    throw new Error(deleteDbError.message);
  }
};

export const useDeleteTestimonial = () => {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: deleteTestimonial,
    onSuccess: () => {
      // Use refetchQueries for immediate update on deletion of pending items
      queryClient.refetchQueries({ queryKey: PENDING_TESTIMONIAL_QUERY_KEY });
      queryClient.refetchQueries({ queryKey: ADMIN_PENDING_TESTIMONIALS_KEY });
      // Invalidate public list just in case
      queryClient.invalidateQueries({ queryKey: TESTIMONIAL_QUERY_KEY });
      showSuccess("Testimonial permanently deleted.");
    },
    onError: (error) => {
      showError(`Failed to delete testimonial: ${error.message}`);
    },
  });
};