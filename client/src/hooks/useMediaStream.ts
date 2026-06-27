import { useState, useEffect, useRef, useCallback } from 'react';
import { useToast } from './useToast';

interface UseMediaStreamParams {
  interviewId: string;
  questionId: string;
  onChunkReady: (chunk: ArrayBuffer, isFirst: boolean, isLast: boolean) => void;
}

export const useMediaStream = ({ interviewId, questionId, onChunkReady }: UseMediaStreamParams) => {
  const { showToast } = useToast();
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [permissionState, setPermissionState] = useState<'pending' | 'granted' | 'denied'>('pending');
  const [isRecording, setIsRecording] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunkIndexRef = useRef(0);

  // Initialize camera and mic
  const initDevices = useCallback(async () => {
    try {
      setPermissionState('pending');
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: true,
      });

      setStream(mediaStream);
      setPermissionState('granted');
      return mediaStream;
    } catch (err: any) {
      console.warn('⚠️ Media device access denied. Starting mock stream mode for development...', err.message);
      setPermissionState('denied');
      showToast('Media permissions blocked. Running mock preview room.', 'warning');
      return null;
    }
  }, [showToast]);

  // Clean up streams on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  // Start recording answer
  const startRecording = useCallback(async () => {
    let activeStream = stream;
    if (!activeStream || permissionState === 'denied') {
      activeStream = await initDevices();
    }

    setIsRecording(true);
    chunkIndexRef.current = 0;

    if (!activeStream) {
      // Mock recording behavior in development/offline cases
      console.log('🎙️ Mock recording started.');
      return;
    }

    try {
      const options = { mimeType: 'video/webm;codecs=vp8,opus' };
      const mediaRecorder = new MediaRecorder(activeStream, options);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = async (event) => {
        if (event.data && event.data.size > 0) {
          const arrayBuffer = await event.data.arrayBuffer();
          const isFirst = chunkIndexRef.current === 0;
          chunkIndexRef.current += 1;
          
          // Dispatch buffer chunk
          onChunkReady(arrayBuffer, isFirst, false);
        }
      };

      // Slice chunks every 5 seconds to stream data
      mediaRecorder.start(5000);
    } catch (e) {
      console.warn('MediaRecorder error, falling back to mock upload:', e);
    }
  }, [stream, permissionState, initDevices, onChunkReady]);

  // Stop recording answer
  const stopRecording = useCallback(() => {
    setIsRecording(false);
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      // Final empty chunk to signal completion
      setTimeout(() => {
        onChunkReady(new ArrayBuffer(0), false, true);
      }, 200);
    } else {
      // Send mock complete
      console.log('🎙️ Mock recording stopped. Emitting mock text response.');
      setTimeout(() => {
        onChunkReady(new ArrayBuffer(0), false, true);
      }, 500);
    }
  }, [onChunkReady]);

  return {
    stream,
    permissionState,
    isRecording,
    initDevices,
    startRecording,
    stopRecording,
  };
};

export default useMediaStream;
