import React, { useState } from 'react';
import { MessageSquarePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import TestimonialForm from './TestimonialForm';

const TestimonialSubmissionModal: React.FC = () => {
  const [open, setOpen] = useState(false);

  const handleSuccess = () => {
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="shadow-lg">
          <MessageSquarePlus className="w-5 h-5 mr-2" /> Add Your Review
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Share Your Success Story</DialogTitle>
        </DialogHeader>
        <TestimonialForm onSubmissionSuccess={handleSuccess} />
      </DialogContent>
    </Dialog>
  );
};

export default TestimonialSubmissionModal;