import React, { useState, useEffect } from 'react';
import {
  useParams,
  Link,
  Navigate,
  useSearchParams,
} from 'react-router-dom';
import { useCourses } from '@/hooks/use-courses';
import { useLessons, Lesson } from '@/hooks/use-lessons';
import { useEnrollInCourse, useIsEnrolled } from '@/hooks/use-enrollments';
import { useSession } from '@/components/auth/SessionContextProvider';
import {
  Loader2,
  PlayCircle,
  Clock,
  ArrowLeft,
  Video,
  Lock,
  ShoppingCart,
  Check,
  LogIn,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import AnimateIn from '@/components/AnimateIn';
import LessonVideoPlayer from '@/components/LessonVideoPlayer';
import { getDisplayCurrency, formatPrice } from '@/lib/currency-utils';
import { loadStripe } from '@stripe/stripe-js';
import { showError, showSuccess } from '@/utils/toast';
import { supabase } from '@/integrations/supabase/supabase';

// Initialise Stripe (publishable key is read from .env.local)
// NOTE: We still load Stripe.js, but it's not strictly needed for this redirection method.
const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'your_stripe_publishable_key',
);

// Hardcoded full URL for the Edge Function
const STRIPE_CHECKOUT_FUNCTION_URL = 'https://txyvjlimhzpfpvxvxozl.supabase.co/functions/v1/create-stripe-checkout';

const CourseDetail = () => {
  /* ------------------------------------------------------------------ */
  /* Router / session data                                               */
  /* ------------------------------------------------------------------ */
  const { courseId } = useParams<{ courseId: string }>();
  const { user, session, isLoading: isSessionLoading } = useSession();
  const [searchParams] = useSearchParams();

  /* ------------------------------------------------------------------ */
  /* Data fetching                                                       */
  /* ------------------------------------------------------------------ */
  const { data: courses, isLoading: isCourseLoading } = useCourses();
  const course = courses?.find((c) => c.id === courseId);

  const { isEnrolled, isLoading: isEnrollmentLoading, refetch: refetchEnrollment } =
    useIsEnrolled(courseId || '');
  const { mutate: enroll, isPending: isEnrolling } = useEnrollInCourse();

  const { data: lessons, isLoading: isLessonsLoading } = useLessons(courseId || '');

  /* ------------------------------------------------------------------ */
  /* Local UI state                                                      */
  /* ------------------------------------------------------------------ */
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const displayCurrency = getDisplayCurrency();
  const formattedPrice = course ? formatPrice(course.price, displayCurrency) : '';

  /* ------------------------------------------------------------------ */
  /* Effects                                                             */
  /* ------------------------------------------------------------------ */
  // Auto‑select the first lesson when lessons load
  useEffect(() => {
    if (lessons && lessons.length > 0 && !activeLesson) {
      setActiveLesson(lessons[0]);
    }
  }, [lessons, activeLesson]);

  // Handle Stripe redirect results (success / cancel)
  useEffect(() => {
    if (searchParams.get('success')) {
      showSuccess('Payment successful! You are now enrolled in the course.');
      refetchEnrollment();
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    if (searchParams.get('canceled')) {
      showError('Payment was canceled. You can try again.');
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [searchParams, refetchEnrollment]);

  /* ------------------------------------------------------------------ */
  /* Handlers                                                            */
  /* ------------------------------------------------------------------ */
  const handleEnroll = () => {
    if (!user || !courseId) return;
    enroll({ courseId, userId: user.id });
  };

  const handleCheckout = async () => {
    if (!user || !courseId || course?.is_free || !course?.price) {
      showError('Invalid course or user state for checkout.');
      return;
    }

    setIsCheckingOut(true);
    try {
      // 1. Call Edge Function to create Stripe Checkout Session
      const response = await fetch(STRIPE_CHECKOUT_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({
          courseId,
          userId: user.id,
          targetCurrency: displayCurrency,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({ error: 'Unknown function error' }));
        console.error('Edge Function HTTP Error:', response.status, errorBody);
        throw new Error(`Edge Function failed with status ${response.status}: ${errorBody.error || 'Check Supabase logs.'}`);
      }

      const data = await response.json();
      const { sessionUrl } = data;
      
      if (!sessionUrl) throw new Error('Failed to create a checkout session (missing sessionUrl).');

      // 2. Redirect the user directly to the Stripe hosted page URL
      window.location.href = sessionUrl;

    } catch (err) {
      console.error('Checkout failed (full error):', err);
      showError(`Payment initiation failed: ${(err as Error).message}`);
    } finally {
      setIsCheckingOut(false);
    }
  };

  /* ------------------------------------------------------------------ */
  /* Loading / error handling                                            */
  /* ------------------------------------------------------------------ */
  if (isCourseLoading || isSessionLoading) {
    return (
      <div className="container mx-auto p-4 flex justify-center items-center h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!course) {
    return <Navigate to="/404" replace />;
  }

  /* ------------------------------------------------------------------ */
  /* UI rendering based on enrollment / payment state                    */
  /* ------------------------------------------------------------------ */
  const renderCourseAccess = () => {
    if (isEnrollmentLoading) {
      return (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="mt-2">Checking your enrollment status...</p>
        </div>
      );
    }

    if (!session) {
      return (
        <div className="text-center py-12 bg-muted rounded-xl border border-border shadow-inner">
          <Lock className="w-10 h-10 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-3">Access Restricted</h2>
          <p className="text-muted-foreground mb-6">
            Please log in or sign up to enroll in this course.
          </p>
          <Button size="lg" asChild>
            <Link to="/login">
              <LogIn className="w-4 h-4 mr-2" /> Login to Enroll
            </Link>
          </Button>
        </div>
      );
    }

    if (!isEnrolled) {
      if (course.is_free) {
        return (
          <div className="text-center py-12 bg-secondary rounded-xl border border-border shadow-inner">
            <h2 className="text-2xl font-bold mb-3 text-primary">Free Enrollment</h2>
            <p className="text-muted-foreground mb-6">
              Enroll now to gain instant access to all lessons in this course.
            </p>
            <Button size="lg" onClick={handleEnroll} disabled={isEnrolling}>
              {isEnrolling ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Check className="w-4 h-4 mr-2" />
              )}
              Enroll for Free
            </Button>
          </div>
        );
      }

      // Paid course – show Stripe “Buy Now”
      return (
        <div className="text-center py-12 bg-secondary rounded-xl border border-border shadow-inner">
          <h2 className="text-2xl font-bold mb-3 text-primary">Premium Course</h2>
          <p className="text-muted-foreground mb-6">
            This course is available for {formattedPrice}. Click below to purchase and gain access.
          </p>
          <Button size="lg" onClick={handleCheckout} disabled={isCheckingOut}>
            {isCheckingOut ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <ShoppingCart className="w-4 h-4 mr-2" />
            )}
            Buy Now ({formattedPrice})
          </Button>
        </div>
      );
    }

    // --------------------------------------------------------------
    // Enrolled – show the actual course UI
    // --------------------------------------------------------------
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main lesson viewer */}
        <div className="lg:col-span-2 space-y-8">
          <AnimateIn>
            <Card className="shadow-xl">
              <CardHeader>
                <h1 className="text-3xl font-bold text-primary">{course.title}</h1>
                <p className="text-muted-foreground">{course.description}</p>
              </CardHeader>
              <CardContent>
                {activeLesson ? (
                  <div className="space-y-4">
                    <h2 className="text-2xl font-semibold">{activeLesson.title}</h2>
                    <LessonVideoPlayer videoUrl={activeLesson.video_url} title={activeLesson.title} />
                  </div>
                ) : (
                  <div className="h-96 flex items-center justify-center bg-secondary rounded-lg">
                    <Video className="w-12 h-12 text-muted-foreground" />
                    <p className="ml-4 text-muted-foreground">
                      No lessons have been added to this course yet.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </AnimateIn>
        </div>

        {/* Lesson list sidebar */}
        <div className="lg:col-span-1">
          <AnimateIn delay={150}>
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle className="text-xl">
                  Course Lessons ({lessons?.length || 0})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 max-h-[70vh] overflow-y-auto">
                {isLessonsLoading ? (
                  <div className="text-center py-4">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                  </div>
                ) : (
                  lessons?.map((lesson) => (
                    <div
                      key={lesson.id}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        activeLesson?.id === lesson.id
                          ? 'bg-primary text-primary-foreground shadow-md'
                          : 'hover:bg-secondary'
                      }`}
                      onClick={() => setActiveLesson(lesson)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <PlayCircle className="w-5 h-5 flex-shrink-0" />
                          <span className="font-medium line-clamp-1">
                            {lesson.order_index}. {lesson.title}
                          </span>
                        </div>
                        <span className="text-xs flex items-center opacity-70">
                          <Clock className="w-4 h-4 mr-1" /> {lesson.duration || 'N/A'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
                {(!lessons || lessons.length === 0) && (
                  <p className="text-muted-foreground text-sm p-4">
                    No lessons have been added to this course yet.
                  </p>
                )}
              </CardContent>
            </Card>
          </AnimateIn>
        </div>
      </div>
    );
  };

  /* ------------------------------------------------------------------ */
  /* Final render                                                       */
  /* ------------------------------------------------------------------ */
  return (
    <div className="container px-4 md:px-8 py-12">
      <AnimateIn>
        <Button variant="outline" asChild className="mb-6">
          <Link to="/courses">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Courses
          </Link>
        </Button>
      </AnimateIn>

      {renderCourseAccess()}
    </div>
  );
};

export default CourseDetail;