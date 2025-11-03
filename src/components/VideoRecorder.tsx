import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Video, Mic, StopCircle, Play, Camera, Loader2, AlertTriangle, RefreshCw, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { showError } from '@/utils/toast';

interface VideoRecorderProps {
  onVideoRecorded: (file: File) => void;
  onClear: () => void;
  disabled: boolean;
}

type RecordingState = 'uninitialized' | 'idle' | 'requesting' | 'recording' | 'paused' | 'preview' | 'error';

const VideoRecorder: React.FC<VideoRecorderProps> = ({ onVideoRecorded, onClear, disabled }) => {
  const [state, setState] = useState<RecordingState>('uninitialized');
  const [error, setError] = useState<string | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    }
  }, []);

  const startStream = useCallback(async () => {
    setError(null);
    setRecordedBlob(null);
    onClear(); // Clear any previous recorded file in parent
    setState('requesting');
    
    // Ensure any existing stream is stopped before requesting a new one
    stopStream(); 

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true; // Mute local playback
        // We must wait for the video element to load the stream before setting state to idle
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setState('idle');
        };
      } else {
        setState('idle'); // Fallback if ref isn't ready
      }
    } catch (err) {
      console.error("Error accessing media devices:", err);
      // Ensure stream is stopped even on partial failure
      stopStream(); 
      
      let errorMessage = "Cannot access camera/microphone. Please check permissions.";
      if (err instanceof Error && err.name === 'NotAllowedError') {
        errorMessage = "Camera/Mic access denied. Please grant permissions in your browser settings.";
      }
      setError(errorMessage);
      setState('error');
    }
  }, [onClear, stopStream]);

  useEffect(() => {
    // Cleanup stream when component unmounts
    return () => {
      stopStream();
    };
  }, [stopStream]);

  const startRecording = () => {
    if (!streamRef.current) {
      showError("Camera stream not active.");
      return;
    }
    
    chunksRef.current = [];
    // Use a common mimeType that supports video and audio
    const options = { mimeType: 'video/webm; codecs=vp8,opus' }; 
    
    try {
      const recorder = new MediaRecorder(streamRef.current, options);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        setRecordedBlob(blob);
        
        // Stop the live stream preview
        stopStream();
        
        setState('preview');
      };

      recorder.start();
      setState('recording');
    } catch (e) {
      console.error("Error starting MediaRecorder:", e);
      showError("Failed to start recording. Browser might not support MediaRecorder.");
      setState('idle');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };
  
  const handleSave = () => {
    if (recordedBlob) {
      const videoFile = new File([recordedBlob], `testimonial-${Date.now()}.webm`, { type: recordedBlob.type });
      onVideoRecorded(videoFile);
      // We don't change state back to idle here, as the parent component handles the final submission.
    }
  };
  
  const handleClear = () => {
    setRecordedBlob(null);
    onClear();
    setState('uninitialized'); // Go back to initial state
  };

  const renderControls = () => {
    switch (state) {
      case 'uninitialized':
        return (
          <Button onClick={startStream} disabled={disabled} type="button">
            <Camera className="mr-2 h-4 w-4" /> Start Camera
          </Button>
        );
      case 'requesting':
        return <Button disabled type="button"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Requesting Access...</Button>;
      case 'error':
        return (
          <div className="space-y-2">
            <p className="text-sm text-destructive flex items-center"><AlertTriangle className="w-4 h-4 mr-2" /> {error}</p>
            <Button onClick={startStream} variant="secondary" disabled={disabled} type="button">
              <RefreshCw className="mr-2 h-4 w-4" /> Try Again
            </Button>
          </div>
        );
      case 'idle':
        return (
          <div className="flex space-x-2">
            <Button onClick={startRecording} disabled={disabled} type="button">
              <Video className="mr-2 h-4 w-4" /> Start Recording
            </Button>
            <Button onClick={stopStream} variant="outline" disabled={disabled} type="button">
              <StopCircle className="mr-2 h-4 w-4" /> Stop Camera
            </Button>
          </div>
        );
      case 'recording':
        return (
          <Button onClick={stopRecording} variant="destructive" disabled={disabled} type="button">
            <StopCircle className="mr-2 h-4 w-4" /> Stop Recording
          </Button>
        );
      case 'preview':
        return (
          <div className="flex space-x-2">
            <Button onClick={handleSave} disabled={disabled} type="button">
              <Check className="mr-2 h-4 w-4" /> Use This Video
            </Button>
            <Button onClick={handleClear} variant="outline" disabled={disabled} type="button">
              <RefreshCw className="mr-2 h-4 w-4" /> Record New
            </Button>
          </div>
        );
      default:
        return (
          <Button onClick={startStream} disabled={disabled} type="button">
            <Camera className="mr-2 h-4 w-4" /> Start Camera
          </Button>
        );
    }
  };
  
  const isLiveStreamActive = streamRef.current && (state === 'idle' || state === 'recording');

  return (
    <div className="space-y-4">
      <Card className="p-0">
        <CardContent className="p-0">
          <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden">
            {/* Live Stream Video Element (Visible only when stream is active) */}
            <video
              ref={videoRef}
              className={cn("w-full h-full object-cover", !isLiveStreamActive && 'hidden')}
              autoPlay
              playsInline
            />
            
            {/* Recorded Video Preview (Visible only in preview state) */}
            {state === 'preview' && recordedBlob && (
              <video
                key={recordedBlob.size} // Key change forces re-render and load of new blob
                src={URL.createObjectURL(recordedBlob)}
                className="w-full h-full object-contain bg-black"
                controls
                autoPlay
                playsInline
              />
            )}

            {/* Placeholder when camera is off or error */}
            {state === 'error' && (
              <div className="absolute inset-0 flex items-center justify-center bg-destructive/10 text-destructive">
                <AlertTriangle className="w-8 h-8 mr-2" /> {error}
              </div>
            )}
            {/* Placeholder for uninitialized, requesting, or idle states when stream is not active */}
            {(state === 'uninitialized' || state === 'requesting' || state === 'idle') && !isLiveStreamActive && (
              <div className="absolute inset-0 flex items-center justify-center bg-secondary/50 text-muted-foreground">
                <Camera className="w-8 h-8 mr-2" /> Waiting for Camera Access
              </div>
            )}
            
            {/* Recording Indicator */}
            {state === 'recording' && (
              <div className="absolute top-4 left-4 flex items-center space-x-2 bg-red-600 text-white px-3 py-1 rounded-full">
                <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">REC</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
      <div className="flex justify-center">
        {renderControls()}
      </div>
      
      <p className="text-xs text-muted-foreground text-center">
        Video will be recorded using your webcam and microphone. Max 50MB.
      </p>
    </div>
  );
};

export default VideoRecorder;