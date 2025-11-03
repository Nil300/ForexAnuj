import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Lock, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input"; // Import Input
import { useSession } from "@/components/auth/SessionContextProvider";
import CourseContent from "@/components/CourseContent";

const Courses = () => {
  const { session, isLoading } = useSession();
  const [searchTerm, setSearchTerm] = useState(""); // State for search term

  const renderContent = () => {
    if (isLoading) {
      // Render nothing or a simple loading state while checking session
      return null; 
    }

    if (!session) {
      return (
        <div className="text-center py-20 bg-muted rounded-xl border border-border shadow-lg">
          <Lock className="w-12 h-12 text-primary mx-auto mb-4" />
          <h2 className="text-3xl font-bold mb-3">Access Restricted</h2>
          <p className="text-lg text-muted-foreground mb-6 max-w-xl mx-auto">
            Please log in or sign up to view our comprehensive list of Forex trading courses.
          </p>
          <div className="flex justify-center space-x-4">
            <Button size="lg" asChild>
              <Link to="/login">
                <LogIn className="w-4 h-4 mr-2" /> Log In
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/signup">Sign Up</Link>
            </Button>
          </div>
        </div>
      );
    }

    // User is logged in, show course content
    return <CourseContent searchTerm={searchTerm} />;
  };

  return (
    <div className="container px-4 md:px-8 py-12">
      <header className="text-center mb-12">
        <h1 className="text-5xl font-bold tracking-tight text-foreground mb-3">
          <span className="text-primary">Premium</span> Trading Courses
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Access structured video lessons, practical examples, and downloadable resources to accelerate your trading success.
        </p>
      </header>
      
      {!isLoading && session && (
        <div className="max-w-xl mx-auto mb-10">
          <Input
            placeholder="Search courses by title or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-12 text-base"
          />
        </div>
      )}
      
      {renderContent()}
    </div>
  );
};

export default Courses;