import React, { useState, useRef } from 'react';
import { Upload, Loader2, X, Image } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/supabase';
import { showError, showSuccess } from '@/utils/toast';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const THUMBNAIL_BUCKET = 'course-thumbnails';
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB limit

interface ThumbnailUploadProps {
  courseId: string;
  currentUrl: string | null;
  onUploadSuccess: (url: string) => void;
  onRemoveSuccess: () => void;
  disabled: boolean;
}

const ThumbnailUpload: React.FC<ThumbnailUploadProps> = ({
  courseId,
  currentUrl,
  onUploadSuccess,
  onRemoveSuccess,
  disabled,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      showError("File size must be less than 2MB.");
      return;
    }

    setIsUploading(true);

    // Use the actual file extension dynamically
    const fileExt = file.name.split('.').pop();
    // Use a fixed file name based on course ID and dynamic extension for easy replacement/upsert
    const filePath = `${courseId}/thumbnail.${fileExt}`; 

    try {
      // 1. Upload file to storage (upsert: true overwrites existing file for this course)
      const { error: uploadError } = await supabase.storage
        .from(THUMBNAIL_BUCKET)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
          contentType: file.type, // Use actual file type
        });

      if (uploadError) throw uploadError;

      // 2. Get public URL
      const { data: publicUrlData } = supabase.storage
        .from(THUMBNAIL_BUCKET)
        .getPublicUrl(filePath);
      
      const newThumbnailUrl = publicUrlData.publicUrl;

      onUploadSuccess(newThumbnailUrl);
      showSuccess("Thumbnail uploaded successfully!");

    } catch (error) {
      showError("Upload failed: " + (error as Error).message);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = ''; // Clear file input
      }
    }
  };

  const handleRemove = async () => {
    if (!currentUrl) return;

    setIsUploading(true);
    
    try {
      // Attempt to infer the file path from the current URL for deletion
      const urlParts = currentUrl.split('/');
      // The path in storage starts after the bucket name ('course-thumbnails')
      const bucketIndex = urlParts.indexOf(THUMBNAIL_BUCKET);
      
      let pathInStorage = `${courseId}/thumbnail.jpg`; // Default fallback path

      if (bucketIndex !== -1 && bucketIndex < urlParts.length - 1) {
          // Reconstruct the path from the URL segments after the bucket name
          pathInStorage = urlParts.slice(bucketIndex + 1).join('/');
      }
      
      // 1. Remove from storage
      const { error: deleteError } = await supabase.storage
        .from(THUMBNAIL_BUCKET)
        .remove([pathInStorage]);

      // We ignore deleteError if it's just "file not found"
      if (deleteError && deleteError.message !== 'The resource was not found') {
         throw deleteError;
      }
      
      // 2. Clear profile URL in database (sets it to null via parent component)
      onRemoveSuccess();
      showSuccess("Thumbnail removed.");

    } catch (error) {
      showError("Removal failed: " + (error as Error).message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const isBusy = isUploading || disabled;

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium flex items-center">
        <Image className="w-4 h-4 mr-2 text-primary" /> Custom Thumbnail Upload (Optional)
      </h4>
      
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/png, image/jpeg"
        className="hidden"
        disabled={isBusy}
      />

      {currentUrl && (
        <div className="relative w-full h-32 rounded-md overflow-hidden border mb-2">
          <img src={currentUrl} alt="Current Thumbnail" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center text-white text-sm font-semibold">
            Current Custom Thumbnail
          </div>
        </div>
      )}

      <div className="flex space-x-2">
        <Button 
          type="button" // <-- Added type="button"
          onClick={handleUploadClick} 
          disabled={isBusy}
          size="sm"
          variant={currentUrl ? "outline" : "default"}
        >
          {isBusy && !currentUrl ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Upload className="mr-2 h-4 w-4" />
          )}
          {currentUrl ? "Replace Thumbnail" : "Upload Thumbnail (Max 2MB)"}
        </Button>

        {currentUrl && (
          <Button 
            type="button" // <-- Added type="button"
            variant="destructive" 
            onClick={handleRemove} 
            disabled={isBusy}
            size="sm"
          >
            {isBusy ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <X className="mr-2 h-4 w-4" />
            )}
            Remove
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        {currentUrl ? "A custom thumbnail is set." : "If left empty, the YouTube thumbnail will be used automatically."}
      </p>
    </div>
  );
};

export default ThumbnailUpload;