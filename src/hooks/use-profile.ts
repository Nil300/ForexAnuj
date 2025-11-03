import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/supabase";
import { Tables, TablesUpdate } from "@/integrations/supabase/database.types";
import { useSession } from "@/components/auth/SessionContextProvider";
import { showError, showSuccess } from "@/utils/toast";

export type Profile = Tables<'profiles'>; // Exported type
type ProfileUpdate = TablesUpdate<'profiles'>;

const PROFILE_QUERY_KEY = ['profile'];

const fetchProfile = async (userId: string): Promise<Profile> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return data;
};

export const useProfile = () => {
  const { user, isLoading: isSessionLoading } = useSession();
  const userId = user?.id;

  return useQuery<Profile, Error>({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: () => {
      if (!userId) {
        throw new Error("User ID is required to fetch profile.");
      }
      return fetchProfile(userId);
    },
    enabled: !!userId && !isSessionLoading,
    // Removed deprecated onError option
  });
};

// Update profile mutation
const updateProfile = async (updates: ProfileUpdate): Promise<Profile> => {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', updates.id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return data;
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation<Profile, Error, ProfileUpdate>({
    mutationFn: updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
      showSuccess("Profile updated successfully!");
    },
    onError: (error) => {
      showError(`Failed to update profile: ${error.message}`);
    },
  });
};