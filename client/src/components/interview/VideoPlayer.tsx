import React, { useEffect, useRef } from 'react';

interface VideoPlayerProps {
  stream?: MediaStream | null;
  srcUrl?: string | null;
  muted?: boolean;
  className?: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  stream,
  srcUrl,
  muted = false,
  className = '',
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (video && stream) {
      video.srcObject = stream;
      video.play().catch((err) => console.warn('Autoplay failed or was blocked by browser:', err));
    }
  }, [stream]);

  return (
    <div className={`relative overflow-hidden bg-slate-900 border border-[#2A3347] rounded-xl shadow-inner ${className}`}>
      {/* If neither stream nor URL is present, show placeholder */}
      {!stream && !srcUrl ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-2">
          <svg className="w-8 h-8 opacity-45" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          <span className="text-xs uppercase tracking-widest font-semibold opacity-70">Feed Offline</span>
        </div>
      ) : (
        <video
          ref={videoRef}
          src={srcUrl || undefined}
          controls={!!srcUrl}
          muted={muted || !!stream} // Must be muted when playing live webcam to prevent microphone audio loopback
          className="w-full h-full object-cover"
          playsInline
        />
      )}
    </div>
  );
};

export default VideoPlayer;
