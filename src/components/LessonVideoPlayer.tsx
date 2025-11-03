import React from 'react';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { getYouTubeVideoId } from '@/lib/video-utils';
import { AlertTriangle } from 'lucide-react';

interface LessonVideoPlayerProps {
  videoUrl: string; // Expected to be YouTube URL or Supabase Storage public URL
  title: string;
}

const LessonVideoPlayer: React.FC<LessonVideoPlayerProps> = ({ videoUrl, title }) => {
  const youtubeId = getYouTubeVideoId(videoUrl);
  
  let content;

  if (youtubeId) {
    // Case 1: YouTube Video
    const embedUrl = `https://www.youtube.com/embed/${youtubeId}?autoplay=1`;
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
    // Case 2: Direct Video URL (e.g., Supabase Storage public URL)
    content = (
      <video
        controls
        autoPlay
        className="w-full h-full object-contain bg-black"
        title={title}
        controlsList="nodownload" // Prevents the download option
        disablePictureInPicture // Prevents picture-in-picture mode
        onContextMenu={(e) => e.preventDefault()} // Disables right-click context menu
      >
        {/* Removed type="video/mp4" to allow browser to infer type from headers/extension */}
        <source src={videoUrl} /> 
        {/* Fallback for browsers that don't support the video tag */}
        Your browser does not support the video tag.
      </video>
    );
  } else {
    // Case 3: Invalid or missing URL
    content = (
      <div className="h-full flex flex-col items-center justify-center bg-secondary/50 text-muted-foreground p-4">
        <AlertTriangle className="w-12 h-12 mb-3" />
        <p className="text-lg font-semibold">Video Not Available</p>
        <p className="text-sm text-center mt-1">
          Please ensure a valid YouTube or direct video URL is provided for this lesson.
        </p>
      </div>
    );
  }

  return (
    <AspectRatio ratio={16 / 9} className="bg-black rounded-lg overflow-hidden">
      {content}
    </AspectRatio>
  );
};

export default LessonVideoPlayer;