import React from 'react';
import { useEnrollments } from '@/hooks/use-enrollments';
import { useCourses } from '@/hooks/use-courses';
import { Loader2, BookOpen, Calendar, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const EnrolledCoursesList: React.FC = () => {
  const { data: enrollments, isLoading: isEnrollmentsLoading, isError: isEnrollmentsError } = useEnrollments();
  const { data: courses, isLoading: isCoursesLoading } = useCourses();

  const isLoading = isEnrollmentsLoading || isCoursesLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-6">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <p className="ml-2 text-muted-foreground">Loading your courses...</p>
      </div>
    );
  }

  if (isEnrollmentsError) {
    return <p className="text-destructive">Error loading enrollment data.</p>;
  }

  if (!enrollments || enrollments.length === 0) {
    return (
      <div className="text-center py-10">
        <BookOpen className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
        <p className="text-lg font-medium text-muted-foreground">You are not currently enrolled in any courses.</p>
        <Button asChild className="mt-4">
            <Link to="/courses">Explore Courses</Link>
        </Button>
      </div>
    );
  }
  
  // Map enrollments to include course details
  const enrolledCourses = enrollments.map(enrollment => {
    const courseDetail = courses?.find(c => c.id === enrollment.course_id);
    return {
      ...enrollment,
      courseTitle: courseDetail?.title || 'Unknown Course',
      courseDuration: courseDetail?.duration || 'N/A',
    };
  });

  return (
    <div className="space-y-4">
      {enrolledCourses.map((item) => (
        <Card key={item.id} className="shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <CardTitle className="text-xl font-semibold text-primary flex items-center">
                    <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
                    {item.courseTitle}
                </CardTitle>
                <p className="text-sm text-muted-foreground flex items-center">
                    <Calendar className="w-4 h-4 mr-1" /> Enrolled on: {item.enrolled_at ? format(new Date(item.enrolled_at), 'PPP') : 'N/A'}
                </p>
              </div>
              <Button size="sm" asChild>
                <Link to={`/courses/${item.course_id}`}>Go to Course</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default EnrolledCoursesList;