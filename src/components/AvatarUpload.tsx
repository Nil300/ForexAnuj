import React, { useState, useRef } from 'react';
import { Upload, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSession } from './auth/SessionContextProvider';
import { useProfile, useUpdateProfile, Profile } from '@/hooks/use-profile'; // Import Profile type
import { supabase } from '@/integrations/supabase/supabase';
import { showError, showSuccess } from '@/utils/toast';

const AVATAR_BUCKET = 'avatars';
const SUPABASE_PROJECT_ID = 'txyvjlimhzpfpvxvxozl'; 

const AvatarUpload: React.FC = () => {
  const { user } = useSession();
  // Explicitly type the data returned from useProfile
  const { data: profile } = useProfile() as { data: Profile | undefined };
  const { mutate: updateProfile, isPending: isUpdatingProfile } = useUpdateProfile();
  
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const avatarUrl = profile?.avatar_url;
  
  // Check if the avatar URL points to our Supabase storage (i.e., it's a custom upload)
  const isCustomAvatar = avatarUrl && avatarUrl.includes(SUPABASE_PROJECT_ID);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!user) return;
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      showError("File size must be less than 5MB.");
      return;
    }

    setIsUploading(true);

    const fileExt = file.name.split('.').pop();
    const filePath = `${user.id}/${Date.now()}.${fileExt}`; // Use timestamp for unique file name

    try {
      // 1. Upload file to storage
      const { error: uploadError } = await supabase.storage
        .from(AVATAR_BUCKET)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (uploadError) throw uploadError;

      // 2. Get public URL
      const { data: publicUrlData } = supabase.storage
        .from(AVATAR_BUCKET)
        .getPublicUrl(filePath);
      
      const newAvatarUrl = publicUrlData.publicUrl;

      // 3. Update profile in database
      updateProfile({ id: user.id, avatar_url: newAvatarUrl }, {
        onSuccess: () => {
          showSuccess("Profile picture updated successfully!");
        },
        onError: (err) => {
          showError("Failed to update profile URL: " + err.message);
        }
      });

    } catch (error) {
      showError("Upload failed: " + (error as Error).message);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = ''; // Clear file input
      }
    }
  };

  const handleRemoveAvatar = async () => {
    if (!user || !avatarUrl) return;

    setIsUploading(true);
    
    try {
      if (isCustomAvatar) {
        // If it's a custom uploaded image, delete it from storage first
        const pathSegments = avatarUrl.split('/');
        const bucketIndex = pathSegments.indexOf(AVATAR_BUCKET);
        
        // The path in storage starts after the bucket name
        if (bucketIndex === -1 || bucketIndex === pathSegments.length - 1) {
            showError("Could not determine storage path for deletion.");
            setIsUploading(false);
            return;
        }
        
        // Path in storage is everything after 'avatars/'
        const pathInStorage = pathSegments.slice(bucketIndex + 1).join('/');

        // 1. Remove from storage
        const { error: deleteError } = await supabase.storage
          .from(AVATAR_BUCKET)
          .remove([pathInStorage]);

        if (deleteError) throw deleteError;
      }
      
      // 2. Clear profile URL in database (sets it to null)
      updateProfile({ id: user.id, avatar_url: null }, {
        onSuccess: () => {
          showSuccess("Profile picture removed.");
        },
        onError: (err) => {
          showError("Failed to clear profile URL: " + err.message);
        }
      });

    } catch (error) {
      showError("Removal failed: " + (error as Error).message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const isBusy = isUploading || isUpdatingProfile;

  return (
    <div className="space-y-4">
      <h4 className="text-sm font-medium">Upload a custom image:</h4>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/png, image/jpeg, image/gif"
        className="hidden"
        disabled={isBusy}
      />

      <div className="flex space-x-2">
        <Button 
          onClick={handleUploadClick} 
          disabled={isBusy}
          size="sm"
        >
          {isBusy && !isCustomAvatar ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Upload className="mr-2 h-4 w-4" />
          )}
          {isCustomAvatar ? "Replace Custom Photo" : "Select File to Upload"}
        </Button>

        {avatarUrl && (
          <Button 
            variant="outline" 
            onClick={handleRemoveAvatar} 
            disabled={isBusy}
            size="sm"
          >
            {isBusy && isCustomAvatar ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <X className="mr-2 h-4 w-4" />
            )}
            Remove Avatar
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">Max 5MB. JPG, PNG, GIF.</p>
    </div>
  );
};

export default AvatarUpload;