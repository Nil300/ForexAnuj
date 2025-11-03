import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, BookOpen, Zap, ArrowRight, ShieldCheck, Users, Clock, DollarSign, Loader2, Lock, LogIn } from "lucide-react";
import ImagePlaceholder from "@/components/ImagePlaceholder";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import TestimonialsSection from "@/components/TestimonialsSection";
import { useCourses } from "@/hooks/use-courses"; // Import useCourses
import { getCourseImageId } from "@/lib/utils"; // Import helper
import CourseThumbnail from "@/components/CourseThumbnail"; // Import CourseThumbnail
import AnimateIn from "@/components/AnimateIn"; // New import
import Autoplay from "embla-carousel-autoplay"; // Import Autoplay
import { useSession } from "@/components/auth/SessionContextProvider"; // Import useSession
import { getDisplayCurrency, formatPrice } from '@/lib/currency-utils'; // New import

// Mock data for benefits
const benefits = [
  {
    title: "Expert Mentorship",
    description: "Learn directly from professional traders with proven track records.",
    icon: Users,
  },
  {
    title: "Flexible Learning",
    description: "Access video lessons anytime, anywhere, at your own pace.",
    icon: Clock,
  },
  {
    title: "Practical Strategies",
    description: "Focus on actionable, real-world trading strategies, not just theory.",
    icon: TrendingUp,
  },
];

// Mock data for carousel slides
const carouselSlides = [
  { id: 1, title: "Live Market Analysis", imageId: '1522204532376-5768249f1e67', link: "/courses" },
  { id: 2, title: "Advanced Strategy Webinars", imageId: '1590283603299-a9109627255b', link: "/courses" },
  { id: 3, title: "Risk Management Tools", imageId: '1579621970795-87f172277b95', link: "/courses" },
];

const Home = () => {
  const { session, isLoading: isSessionLoading } = useSession();
  const { data: courses, isLoading: isCoursesLoading, isError } = useCourses();
  
  // Use the first 4 courses as featured courses
  const featuredCourses = courses ? courses.slice(0, 4) : [];
  const displayCurrency = getDisplayCurrency();

  const renderCourseContent = () => {
    if (isSessionLoading) {
      return (
        <div className="text-center py-10">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="mt-2">Checking access...</p>
        </div>
      );
    }

    if (!session) {
      return (
        <AnimateIn delay={0} threshold={0.1}>
          <div className="text-center py-20 bg-muted rounded-xl border border-border shadow-lg">
            <Lock className="w-12 h-12 text-primary mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-3">Unlock Premium Courses</h2>
            <p className="text-lg text-muted-foreground mb-6 max-w-xl mx-auto">
              Log in or sign up to view our popular courses and start your trading journey.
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
        </AnimateIn>
      );
    }

    // User is logged in, show courses
    if (isCoursesLoading) {
      return (
        <div className="text-center py-10">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="mt-2">Loading featured courses...</p>
        </div>
      );
    }

    if (isError || featuredCourses.length === 0) {
      return (
        <div className="text-center py-10 text-muted-foreground">
          <p>No featured courses available right now.</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {featuredCourses.map((course, index) => {
          const fallbackImageId = getCourseImageId(course.id);
          const formattedPrice = course.is_free ? "FREE" : formatPrice(course.price, displayCurrency);
          
          return (
            <AnimateIn key={course.id} delay={index * 100}>
              <Card className="flex flex-col justify-between overflow-hidden shadow-lg transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 h-full"> {/* Added h-full */}
                {/* Course Image Thumbnail */}
                <div className="h-40">
                  <CourseThumbnail 
                    course={course} 
                    fallbackImageId={fallbackImageId}
                    className="w-full h-full"
                  />
                </div>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold">{course.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow space-y-3">
                  {/* Fixed height container for description to ensure consistent card height */}
                  <div className="min-h-[3.75rem]"> 
                    <p className="text-muted-foreground text-sm line-clamp-3">{course.description}</p>
                  </div>
                  <div className="flex justify-between items-center text-sm font-medium pt-2 border-t border-border/50">
                      <span className="flex items-center text-primary">
                          <Clock className="w-4 h-4 mr-1" /> {course.duration}
                      </span>
                      <span className={course.is_free ? "text-green-600 font-bold" : "flex items-center text-foreground"}>
                          {course.is_free ? formattedPrice : formattedPrice}
                      </span>
                  </div>
                </CardContent>
                <div className="p-4 pt-0">
                  <Button variant="secondary" className="w-full" asChild>
                    <Link to={`/courses/${course.id}`} className="flex items-center justify-center">
                      View Details <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                </div>
              </Card>
            </AnimateIn>
          );
        })}
      </div>
    );
  };

  return (
    <div className="container px-4 md:px-8 py-12">
      {/* Hero Section - Dynamic Layout with Image */}
      <section className="grid md:grid-cols-2 gap-12 items-center py-24 md:py-32 mb-12">
        <div className="text-left">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-6 leading-tight">
            <span className="text-primary block">Master the Markets.</span> Trade with Confidence.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-xl">
            Your comprehensive guide to financial freedom through professional Forex education. Learn from industry experts and gain a competitive edge.
          </p>
          <div className="flex space-x-4">
            <Button size="lg" asChild className="px-8 py-6 text-lg font-semibold shadow-lg hover:shadow-xl transition-shadow">
              <Link to="/courses">Explore Courses <ArrowRight className="w-5 h-5 ml-2" /></Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="px-8 py-6 text-lg border-2">
              <Link to="/signup">Get Started Free</Link>
            </Button>
          </div>
        </div>
        
        {/* Visual Placeholder - Large, professional image */}
        <div className="hidden md:block h-96 rounded-xl shadow-2xl overflow-hidden">
          <ImagePlaceholder 
            alt="Professional trading desk setup" 
            imageId="1587614382088-5d6138498c78" // A professional trading image
            className="w-full h-full"
          />
        </div>
      </section>
      
      {/* Carousel/Slides Section */}
      <AnimateIn delay={100}>
        <section className="mb-20">
          <Carousel 
            className="w-full" // Removed max-w-6xl mx-auto
            opts={{
              loop: true, // Added loop functionality
            }}
            plugins={[
              Autoplay({
                delay: 3000, // 3 seconds
              }),
            ]}
          >
            <CarouselContent>
              {carouselSlides.map((slide, index) => (
                <CarouselItem key={index}>
                  <div className="p-1">
                    <Card className="overflow-hidden relative h-[600px]"> {/* Increased height to 600px */}
                      <ImagePlaceholder 
                        alt={slide.title} 
                        imageId={slide.imageId}
                        className="w-full h-full"
                      />
                      <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-12"> {/* Increased padding */}
                        <h3 className="text-5xl md:text-6xl font-bold text-white mb-4">{slide.title}</h3> {/* Increased text size */}
                        <Button asChild variant="secondary" className="w-fit">
                          <Link to={slide.link}>Learn More <ArrowRight className="w-4 h-4 ml-2" /></Link>
                        </Button>
                      </div>
                    </Card>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="hidden md:flex" />
            <CarouselNext className="hidden md:flex" />
          </Carousel>
        </section>
      </AnimateIn>

      {/* Why Choose Us Section - Feature Grid */}
      <section className="mb-20 py-12 bg-secondary/30 rounded-xl">
        <h2 className="text-4xl font-bold text-center mb-16 text-primary">Why Choose Forex Academy?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
          {benefits.map((benefit, index) => (
            <AnimateIn key={benefit.title} delay={index * 150}>
              <Card className="flex flex-col h-full text-center p-6 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 border-t-4 border-primary/50">
                <CardHeader className="flex flex-col items-center">
                  <div className="p-3 rounded-full bg-primary/10 mb-4">
                      <benefit.icon className="w-8 h-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl font-semibold">{benefit.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow">
                  {/* Fixed height container for description */}
                  <div className="min-h-[3rem] flex items-center justify-center">
                    <p className="text-muted-foreground text-sm">{benefit.description}</p>
                  </div>
                </CardContent>
              </Card>
            </AnimateIn>
          ))}
        </div>
      </section>

      {/* Featured Courses Section - Conditional Rendering */}
      <section className="mb-20">
        <h2 className="text-4xl font-bold text-center mb-12 text-foreground">Popular Courses</h2>
        {renderCourseContent()}
      </section>
      
      {/* Testimonials Section */}
      <AnimateIn threshold={0.2}>
        <TestimonialsSection />
      </AnimateIn>

      {/* Call to Action - Elevated */}
      <AnimateIn delay={100}>
        <section className="bg-primary text-primary-foreground p-16 rounded-xl text-center shadow-2xl mt-20">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Ready to Transform Your Trading?</h2>
          <p className="text-xl opacity-90 mb-8 max-w-3xl mx-auto">
            Join thousands of successful traders who started their journey with us. Enroll today and unlock your potential.
          </p>
          <Button size="lg" variant="secondary" asChild className="text-primary hover:bg-secondary/80 px-10 py-6 text-lg font-semibold">
            <Link to="/signup">Enroll Now</Link>
          </Button>
        </section>
      </AnimateIn>
    </div>
  );
};

export default Home;