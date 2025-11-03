import React from 'react';
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { getYouTubeVideoId } from '@/lib/video-utils';
import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CircularVideoModalProps {
  children: React.ReactNode;
  videoUrl: string;
  title: string;
}

const CircularVideoPlayer: React.FC<{ videoUrl: string, title: string }> = ({ videoUrl, title }) => {
  const youtubeId = getYouTubeVideoId(videoUrl);
  
  let content;

  if (youtubeId) {
    // Case 1: YouTube Video - Added controls=0 to hide controls
    const embedUrl = `https://www.youtube.com/embed/${youtubeId}?autoplay=1&controls=0`;
    content = (
      <iframe
        className="w-full h-full"
        src={embedUrl}
        title={`YouTube video player for ${title}`}
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      ></iframe>
    );
  } else if (videoUrl && videoUrl.startsWith('http')) {
    // Case 2: Direct Video URL - Removed 'controls' attribute
    content = (
      <video
        autoPlay
        className="w-full h-full object-cover bg-black"
        title={title}
        controlsList="nodownload"
        disablePictureInPicture
        onContextMenu={(e) => e.preventDefault()}
      >
        <source src={videoUrl} /> 
        Your browser does not support the video tag.
      </video>
    );
  } else {
    // Case 3: Invalid or missing URL
    content = (
      <div className="h-full flex flex-col items-center justify-center bg-secondary/50 text-muted-foreground p-4">
        <AlertTriangle className="w-8 h-8 mb-3" />
        <p className="text-sm text-center mt-1">Video Error</p>
      </div>
    );
  }

  return (
    // Use 1/1 aspect ratio for a square container, which is then rounded to a circle
    <AspectRatio ratio={1 / 1} className="bg-black rounded-full overflow-hidden">
      {content}
    </AspectRatio>
  );
};


const CircularVideoModal: React.FC<CircularVideoModalProps> = ({ children, videoUrl, title }) => {
  const [open, setOpen] = React.useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      {/* Use standard DialogContent but set a fixed size */}
      <DialogContent 
        className="sm:max-w-[450px] p-6"
        // Allow closing on outside click for better UX
      >
        <DialogHeader>
          <DialogTitle className="text-lg">Video Testimonial</DialogTitle>
        </DialogHeader>
        <div className="w-full max-w-[350px] mx-auto">
          <CircularVideoPlayer videoUrl={videoUrl} title={title} />
        </div>
        <p className="text-sm text-muted-foreground text-center mt-2">
          {title}
        </p>
      </DialogContent>
    </Dialog>
  );
};

export default CircularVideoModal;