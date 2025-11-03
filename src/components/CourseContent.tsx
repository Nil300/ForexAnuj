import React from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DollarSign, Clock, ArrowRight, Loader2, CheckCircle, ShoppingCart } from "lucide-react"; // Added CheckCircle, ShoppingCart
import { useCourses } from "@/hooks/use-courses";
import CourseThumbnail from "./CourseThumbnail"; 
import { getCourseImageId } from "@/lib/utils";
import AnimateIn from "./AnimateIn";
import { useIsEnrolled } from "@/hooks/use-enrollments"; // New import
import { useSession } from "./auth/SessionContextProvider"; // New import
import { getDisplayCurrency, formatPrice } from '@/lib/currency-utils'; // New import

interface CourseContentProps {
  searchTerm: string;
}

const CourseCard: React.FC<{ course: any, index: number }> = ({ course, index }) => {
  const { session } = useSession();
  const { isEnrolled, isLoading: isEnrollmentLoading } = useIsEnrolled(course.id);
  const fallbackImageId = getCourseImageId(course.id);
  
  const isPaid = !course.is_free && course.price > 0;
  const displayCurrency = getDisplayCurrency();
  const formattedPrice = formatPrice(course.price, displayCurrency);

  const renderButton = () => {
    if (!session) {
      return (
        <Button className="w-full" asChild>
          <Link to="/login">
            <ShoppingCart className="w-4 h-4 mr-2" /> Login to Enroll
          </Link>
        </Button>
      );
    }

    if (isEnrollmentLoading) {
      return (
        <Button className="w-full" disabled>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Checking Status
        </Button>
      );
    }

    if (isEnrolled) {
      return (
        <Button className="w-full bg-green-600 hover:bg-green-700" asChild>
          <Link to={`/courses/${course.id}`} className="flex items-center justify-center">
            <CheckCircle className="w-4 h-4 mr-2" /> Access Course
          </Link>
        </Button>
      );
    }

    if (isPaid) {
      return (
        <Button className="w-full" asChild>
          <Link to={`/courses/${course.id}`}>
            <ShoppingCart className="w-4 h-4 mr-2" /> Buy Now ({formattedPrice})
          </Link>
        </Button>
      );
    }
    
    // Free course, not enrolled
    return (
      <Button className="w-full" asChild>
        <Link to={`/courses/${course.id}`} className="flex items-center justify-center">
          Enroll for Free <ArrowRight className="w-4 h-4 ml-2" />
        </Link>
      </Button>
    );
  };

  return (
    <AnimateIn delay={index * 100} threshold={0.1}>
      <Card className="flex flex-col justify-between overflow-hidden shadow-md transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
        {/* Course Image Thumbnail */}
        <div className="h-40">
          <CourseThumbnail 
            course={course} 
            fallbackImageId={fallbackImageId}
            className="w-full h-full"
          />
        </div>
        <CardHeader className="pb-3">
          <CardTitle className="text-xl font-semibold">{course.title}</CardTitle>
        </CardHeader>
        <CardContent className="flex-grow space-y-3">
          <CardDescription className="line-clamp-3">{course.description}</CardDescription>
          
          <div className="flex justify-between items-center text-sm font-medium pt-2 border-t border-border/50">
              <span className="flex items-center text-primary">
                  <Clock className="w-4 h-4 mr-1" /> {course.duration}
              </span>
              <span className="flex items-center text-foreground font-bold">
                  {course.is_free ? (
                    <span className="text-green-600">FREE</span>
                  ) : (
                    formattedPrice
                  )}
              </span>
          </div>
        </CardContent>
        <CardFooter>
          {renderButton()}
        </CardFooter>
      </Card>
    </AnimateIn>
  );
};


const CourseContent: React.FC<CourseContentProps> = ({ searchTerm }) => {
  const { data: courses, isLoading, isError, error } = useCourses();
  
  const term = searchTerm.toLowerCase().trim();

  const filteredCourses = courses?.filter(course => {
    if (!term) return true;
    
    const titleMatch = course.title.toLowerCase().includes(term);
    const descriptionMatch = course.description && course.description.toLowerCase().includes(term);
    
    return titleMatch || descriptionMatch;
  });


  if (isLoading) {
    return (
      <div className="text-center py-12">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="mt-2">Loading courses...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-12 text-destructive">
        <p>Error loading courses: {error.message}</p>
      </div>
    );
  }
  
  if (filteredCourses && filteredCourses.length === 0) {
    return (
      <div className="text-center py-10 text-muted-foreground">
        <p>No courses found matching "{searchTerm}".</p>
      </div>
    );
  }

  return (
    <>
      {filteredCourses && filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCourses.map((course, index) => (
            <CourseCard key={course.id} course={course} index={index} />
          ))}
        </div>
      ) : (
        <div className="text-center py-10 text-muted-foreground">
          <p>No courses found matching "{searchTerm}".</p>
        </div>
      )}
      
      <AnimateIn delay={200} threshold={0.1}>
        <section className="mt-12 text-center p-8 border rounded-xl bg-secondary/50">
          <h3 className="text-2xl font-semibold mb-3">Join Our Free Community</h3>
          <p className="text-muted-foreground mb-4 max-w-2xl mx-auto">
            Get free daily market analysis, trading tips, and connect with other traders in our Telegram channel.
          </p>
          <Button variant="default" asChild>
              <a href="https://t.me/livetraderanuj" target="_blank" rel="noopener noreferrer">
                  Join Telegram Channel
              </a>
          </Button>
        </section>
      </AnimateIn>
    </>
  );
};

export default CourseContent;