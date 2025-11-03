import React from 'react';
import { cn } from '@/lib/utils';
import { useInView } from '@/hooks/use-in-view';

interface AnimateInProps {
  children: React.ReactNode;
  delay?: number; // Delay in ms
  className?: string;
  threshold?: number; // Intersection threshold (0.1 = 10% visible)
}

const AnimateIn: React.FC<AnimateInProps> = ({ 
  children, 
  delay = 0, 
  className, 
  threshold = 0.1 
}) => {
  const [ref, inView] = useInView({ threshold });

  const transitionStyle = {
    transitionDelay: `${delay}ms`,
  };

  return (
    <div
      ref={ref as React.RefObject<HTMLDivElement>}
      className={cn(
        "transition-all duration-1000 ease-out",
        inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8",
        className
      )}
      style={transitionStyle}
    >
      {children}
    </div>
  );
};

export default AnimateIn;