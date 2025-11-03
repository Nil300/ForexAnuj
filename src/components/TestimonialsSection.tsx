import React from 'react';
import { Quote, Star, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import ImagePlaceholder from './ImagePlaceholder';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import AnimateIn from './AnimateIn'; // Import AnimateIn

// Mock Testimonial Data (Subset for preview)
const testimonials = [
  {
    id: 1,
    name: "Alex R.",
    title: "Full-Time Trader",
    quote: "Forex Academy transformed my approach to risk management. The advanced technical analysis course is worth every penny. Highly recommended for serious traders!",
    rating: 5,
    imageId: '1522204532376-5768249f1e67',
  },
  {
    id: 2,
    name: "Sarah M.",
    title: "Beginner Investor",
    quote: "I started with zero knowledge, and the Fundamentals course made everything clear and actionable. The community support is fantastic.",
    rating: 5,
    imageId: '1590283603299-a9109627255b',
  },
  {
    id: 3,
    name: "David L.",
    title: "Swing Trader",
    quote: "The focus on trading psychology was a game-changer. It helped me overcome emotional trading and stick to my plan consistently.",
    rating: 4,
    imageId: '1554224155-672685734410',
  },
];

const TestimonialsSection: React.FC = () => {
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        className={cn(
          "w-4 h-4 fill-yellow-500",
          index < rating ? "text-yellow-500" : "text-gray-300 dark:text-gray-600"
        )}
      />
    ));
  };

  return (
    <section className="py-12">
      <h2 className="text-4xl font-bold text-center mb-12 text-foreground">
        What Our <span className="text-primary">Students Say</span>
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {testimonials.map((testimonial, index) => (
          <AnimateIn key={testimonial.id} delay={index * 150}>
            <Card className="flex flex-col justify-between p-6 shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1 h-full">
              <CardHeader className="p-0 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex space-x-1">
                    {renderStars(testimonial.rating)}
                  </div>
                  <Quote className="w-6 h-6 text-primary opacity-50" />
                </div>
              </CardHeader>
              <CardContent className="p-0 flex-grow">
                {/* Enforce minimum height for quote content */}
                <div className="min-h-[6rem]"> 
                  <p className="text-muted-foreground italic mb-4 line-clamp-5">
                    "{testimonial.quote}"
                  </p>
                </div>
              </CardContent>
              <div className="flex items-center pt-4 border-t border-border/50">
                <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 mr-4">
                  {/* Using ImagePlaceholder for random avatar images */}
                  <ImagePlaceholder 
                    alt={testimonial.name} 
                    imageId={testimonial.imageId}
                    className="w-full h-full"
                  />
                </div>
                <div>
                  <p className="font-semibold text-sm">{testimonial.name}</p>
                  <p className="text-xs text-primary">{testimonial.title}</p>
                </div>
              </div>
            </Card>
          </AnimateIn>
        ))}
      </div>
      
      <div className="text-center mt-10">
        <Button size="lg" asChild>
          <Link to="/testimonials">
            View All Testimonials <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </Button>
      </div>
    </section>
  );
};

export default TestimonialsSection;