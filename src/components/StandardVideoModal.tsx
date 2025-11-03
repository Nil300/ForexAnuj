import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import LessonVideoPlayer from './LessonVideoPlayer';

interface StandardVideoModalProps {
  children: React.ReactNode;
  videoUrl: string;
  title: string;
}

const StandardVideoModal: React.FC<StandardVideoModalProps> = ({ children, videoUrl, title }) => {
  // We use a state to control the video playback. 
  // When the dialog closes, we reset the state to stop the video.
  const [open, setOpen] = React.useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      {/* Adjusted max-width to sm:max-w-[400px] for a smaller, focused modal */}
      <DialogContent className="sm:max-w-[400px] p-0 border-none bg-transparent shadow-none">
        <div className="bg-card rounded-lg overflow-hidden">
          <DialogHeader className="p-4 border-b">
            <DialogTitle className="text-lg">{title}</DialogTitle>
          </DialogHeader>
          <div className="p-0">
            {/* LessonVideoPlayer handles the aspect ratio and embedding */}
            <LessonVideoPlayer videoUrl={videoUrl} title={title} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default StandardVideoModal;