import React from "react";
import { User, Mail, Loader2, LogOut, Settings, Phone, BookOpen } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSession } from "@/components/auth/SessionContextProvider";
import { useProfile, type Profile } from "@/hooks/use-profile"; // Use type-only import for Profile
import { supabase } from "@/integrations/supabase/supabase";
import { showError } from "@/utils/toast";
import ProfileForm from "@/components/ProfileForm";
import AvatarManagementModal from "@/components/AvatarManagementModal";
import AnimateIn from "@/components/AnimateIn";
import EnrolledCoursesList from "@/components/EnrolledCoursesList"; // New import

const Profile = () => {
  const { user } = useSession();
  // Explicitly type the data returned from useProfile
  const { data: profile, isLoading, isError } = useProfile() as { data: Profile | undefined, isLoading: boolean, isError: boolean };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      showError("Failed to log out: " + error.message);
    }
  };

  const displayName = profile?.first_name || user?.email?.split('@')[0] || 'User';

  const renderAccountContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-6">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <p className="ml-2 text-muted-foreground">Loading profile...</p>
        </div>
      );
    }

    if (isError) {
      return <p className="text-destructive">Could not load profile data.</p>;
    }

    return (
      <div className="space-y-4">
        <div className="flex items-center space-x-3">
          <Mail className="w-5 h-5 text-muted-foreground" />
          <p className="font-medium">Email: <span className="text-primary">{user?.email}</span></p>
        </div>
        {profile?.phone_number && (
          <div className="flex items-center space-x-3">
            <Phone className="w-5 h-5 text-muted-foreground" />
            <p className="font-medium">Phone: <span className="text-primary">{profile.phone_number}</span></p>
          </div>
        )}
        {profile?.role && (
          <div className="flex items-center space-x-3">
            <User className="w-5 h-5 text-muted-foreground" />
            <p className="font-medium">Role: <span className="text-primary capitalize">{profile.role}</span></p>
          </div>
        )}
        <div className="pt-4">
          <Button variant="destructive" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" /> Log Out
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="container px-4 md:px-8 py-12 max-w-4xl mx-auto">
      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold text-primary mb-3">User Profile Portal</h1>
        <p className="text-xl text-muted-foreground">
          Welcome back, {displayName}. Manage your account and preferences here.
        </p>
      </header>

      <Tabs defaultValue="courses" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-xl mx-auto mb-6">
          <TabsTrigger value="courses" className="flex items-center">
            <BookOpen className="w-4 h-4 mr-2" /> My Courses
          </TabsTrigger>
          <TabsTrigger value="account" className="flex items-center">
            <User className="w-4 h-4 mr-2" /> Account
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center">
            <Settings className="w-4 h-4 mr-2" /> Edit Profile
          </TabsTrigger>
        </TabsList>
        
        {/* My Courses Tab Content */}
        <TabsContent value="courses">
          <AnimateIn>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-3">
                  <BookOpen className="w-6 h-6 text-primary" />
                  <span>Enrolled Courses</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <EnrolledCoursesList />
              </CardContent>
            </Card>
          </AnimateIn>
        </TabsContent>

        {/* Account Tab Content (Read-only info) */}
        <TabsContent value="account">
          <AnimateIn>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-3">
                  <User className="w-6 h-6 text-primary" />
                  <span>Personal Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {renderAccountContent()}
              </CardContent>
            </Card>
          </AnimateIn>
        </TabsContent>

        {/* Edit Profile Tab Content */}
        <TabsContent value="settings">
          <AnimateIn>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-3">
                  <Settings className="w-6 h-6 text-primary" />
                  <span>Update Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-8">
                <AvatarManagementModal />
                <ProfileForm />
              </CardContent>
            </Card>
          </AnimateIn>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Profile;