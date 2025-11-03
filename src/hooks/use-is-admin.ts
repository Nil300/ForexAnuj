import { useProfile, Profile } from "./use-profile"; // Import Profile type

/**
 * Hook to determine if the currently logged-in user has the 'admin' role.
 * Requires the user to be authenticated.
 */
export const useIsAdmin = () => {
  // Explicitly cast data to Profile | undefined to help TS inference
  const { data: profile, isLoading: isProfileLoading } = useProfile() as { data: Profile | undefined, isLoading: boolean };

  const isAdmin = profile?.role === 'admin';
  
  return { isAdmin, isProfileLoading };
};