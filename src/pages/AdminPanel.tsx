import React from "react";
import { Link } from "react-router-dom";
import { Lock, Upload, Settings, Database, LogOut, Palette, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSession } from "@/components/auth/SessionContextProvider";
import { supabase } from "@/integrations/supabase/supabase";
import { showError } from "@/utils/toast";
import ThemeToggle from "@/components/ThemeToggle"; // New import

export const AdminContent = () => {
  const { user } = useSession();

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      showError("Failed to log out: " + error.message);
    }
  };

  return (
    <div className="container px-4 md:px-8 py-12">
      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold text-primary mb-3">Admin Panel</h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Welcome, {user?.email}. Manage your courses and content here.
        </p>
        <Button variant="outline" className="mt-4" onClick={handleLogout}>
          <LogOut className="w-4 h-4 mr-2" /> Log Out
        </Button>
      </header>

      <div className="max-w-4xl mx-auto space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
                <CardHeader>
                    <Upload className="w-6 h-6 text-primary" />
                    <CardTitle>Manage Courses</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">Upload new video links and update course descriptions.</p>
                    <Button size="sm" className="mt-4 w-full" asChild>
                        <Link to="/admin/courses">Go to Course Manager</Link>
                    </Button>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <MessageSquare className="w-6 h-6 text-primary" />
                    <CardTitle>Review Testimonials</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">Approve or reject user-submitted reviews before they go live.</p>
                    <Button size="sm" className="mt-4 w-full" asChild>
                        <Link to="/admin/testimonials">Go to Review Queue</Link>
                    </Button>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <Database className="w-6 h-6 text-primary" />
                    <CardTitle>View Analytics</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">Monitor student progress and course popularity.</p>
                    <Button size="sm" variant="outline" className="mt-4 w-full">View Reports</Button>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <Settings className="w-6 h-6 text-primary" />
                    <CardTitle>System Settings</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">Configure site-wide parameters and user roles.</p>
                    <Button size="sm" variant="outline" className="mt-4 w-full">Configure</Button>
                </CardContent>
            </Card>
        </div>
        
        {/* Theme Chooser Card */}
        <Card className="md:col-span-3">
            <CardHeader>
                <Palette className="w-6 h-6 text-primary" />
                <CardTitle>Theme Settings</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Switch between light, dark, or system default themes.</p>
                <ThemeToggle />
            </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Export AdminContent as default for simplicity in routing
export default AdminContent;