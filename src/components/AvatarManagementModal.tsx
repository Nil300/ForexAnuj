import React, { useState } from 'react';
import { Camera, Upload, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AvatarUpload from './AvatarUpload';
import AvatarSelector from './AvatarSelector';
import { useProfile, Profile } from '@/hooks/use-profile'; // Import Profile type
import { useSession } from './auth/SessionContextProvider';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import AvatarPreview from './AvatarPreview'; // Import AvatarPreview

const AvatarManagementModal: React.FC = () => {
  const [open, setOpen] = useState(false);
  // Explicitly type the data returned from useProfile
  const { data: profile, isLoading: isProfileLoading } = useProfile() as { data: Profile | undefined, isLoading: boolean };
  const { user } = useSession();

  const displayName = profile?.first_name || user?.email?.split('@')[0] || 'U';
  const initials = displayName.slice(0, 2).toUpperCase();
  const avatarUrl = profile?.avatar_url;
  
  // Determine button text
  const buttonText = avatarUrl ? "Change Avatar" : "Add Avatar";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div className="flex flex-col items-center space-y-4">
          <Avatar className="h-24 w-24 border-4 border-primary/50">
            {/* Use AvatarPreview instead of AvatarImage */}
            {avatarUrl ? (
              <AvatarPreview url={avatarUrl} alt={displayName} className="w-full h-full" />
            ) : (
              <AvatarFallback className="bg-primary text-primary-foreground text-3xl">
                {initials}
              </AvatarFallback>
            )}
          </Avatar>
          <Button variant="outline" size="sm" disabled={isProfileLoading}>
            <Camera className="mr-2 h-4 w-4" /> {buttonText}
          </Button>
        </div>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Manage Profile Avatar</DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="select" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="select">
              <Palette className="w-4 h-4 mr-2" /> Select Style
            </TabsTrigger>
            <TabsTrigger value="upload">
              <Upload className="w-4 h-4 mr-2" /> Upload Custom
            </TabsTrigger>
          </TabsList>

          <TabsContent value="select" className="pt-4">
            <AvatarSelector />
          </TabsContent>
          
          <TabsContent value="upload" className="pt-4">
            <AvatarUpload />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default AvatarManagementModal;