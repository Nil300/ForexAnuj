import React, { useMemo } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSession } from './auth/SessionContextProvider';
import { useProfile, useUpdateProfile, Profile } from '@/hooks/use-profile'; // Import Profile type
import { showError } from '@/utils/toast';
import AvatarPreview from './AvatarPreview';
import { generateDiceBearSvg, svgToDataUri, DICEBEAR_STYLES_LIST } from '@/lib/avatar-generator'; // Import local generator

const AvatarSelector: React.FC = () => {
  const { user } = useSession();
  // Explicitly type the data returned from useProfile
  const { data: profile, isLoading: isProfileLoading } = useProfile() as { data: Profile | undefined, isLoading: boolean };
  const { mutate: updateProfile, isPending: isUpdatingProfile } = useUpdateProfile();

  const isBusy = isProfileLoading || isUpdatingProfile;
  const currentAvatarUrl = profile?.avatar_url;
  
  // Use user ID or email as a unique seed for generation
  const seed = user?.id || user?.email || 'default-user';

  // Generate options locally, memoized to run only when the seed changes
  const AVATAR_OPTIONS = useMemo(() => {
    return DICEBEAR_STYLES_LIST.map(style => {
      const svgString = generateDiceBearSvg(style, seed);
      const dataUri = svgString ? svgToDataUri(svgString) : null;
      
      return {
        dataUri: dataUri,
        style: style,
      };
    }).filter(option => option.dataUri !== null); // Filter out any failed generations
  }, [seed]);

  const handleSelectAvatar = (dataUri: string) => {
    if (!user) {
      showError("You must be logged in to change your avatar.");
      return;
    }
    
    if (isBusy) return;

    // Store the SVG Data URI directly in the database
    updateProfile({ id: user.id, avatar_url: dataUri });
  };

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium">Select a Generated Avatar Style:</h4>
      <div className="grid grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
        {AVATAR_OPTIONS.map((option) => (
          <button
            key={option.style}
            onClick={() => handleSelectAvatar(option.dataUri!)}
            disabled={isBusy}
            title={option.style}
            className={cn(
              "relative w-full aspect-square rounded-full border-2 transition-all duration-200",
              currentAvatarUrl === option.dataUri
                ? "border-primary ring-2 ring-primary/50"
                : "border-transparent hover:border-muted-foreground/50",
              isBusy && "opacity-50 cursor-not-allowed"
            )}
          >
            <AvatarPreview 
              url={option.dataUri} 
              alt={`DiceBear ${option.style} avatar`} 
              className="w-full h-full"
            />
            {currentAvatarUrl === option.dataUri && (
              <div className="absolute inset-0 flex items-center justify-center bg-primary/30 rounded-full">
                <Check className="w-4 h-4 text-white" />
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default AvatarSelector;