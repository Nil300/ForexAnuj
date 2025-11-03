import React from 'react';
import { cn } from '@/lib/utils';

interface TelegramIconProps {
  className?: string;
}

const TelegramIcon: React.FC<TelegramIconProps> = ({ className }) => {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={cn("w-6 h-6", className)}
    >
      {/* Background circle (optional, but often part of the visual identity) */}
      {/* <circle cx="12" cy="12" r="11" fill="#0088CC" stroke="none" /> */}
      
      {/* The iconic paper plane path */}
      <path 
        d="M20.52 3.21l-18.1 7.05c-1.1.43-1.1 1.17 0 1.6l4.87 1.9 10.8-6.8c.4-.25.75-.1.4.15l-8.5 7.85v4.1c.5.1 1.1-.2 1.4-.5l2.7-2.6 4.8 3.7c.8.4 1.4.2 1.6-.8l3.3-16.2c.2-1.1-.4-1.6-1.5-1.2z" 
        fill="white" 
        stroke="white" 
        strokeWidth="1.5"
      />
    </svg>
  );
};

export default TelegramIcon;