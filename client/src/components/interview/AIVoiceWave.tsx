import React from 'react';
import { clsx } from 'clsx';

interface AIVoiceWaveProps {
  isSpeaking: boolean;
}

export const AIVoiceWave: React.FC<AIVoiceWaveProps> = ({ isSpeaking }) => {
  const bars = [1, 2, 3, 4, 5, 6, 7];

  return (
    <div className="flex items-center justify-center gap-1.5 h-16 w-full">
      {bars.map((bar, idx) => {
        // Staggered animation delays for wave movement
        const delay = `${idx * 0.15}s`;

        return (
          <div
            key={idx}
            style={{ animationDelay: isSpeaking ? delay : '0s' }}
            className={clsx(
              'w-1.5 rounded-full bg-gradient-to-t from-[#6366F1] to-[#8B5CF6] transition-all duration-300 origin-bottom',
              isSpeaking ? 'animate-wave-bar h-8' : 'h-2 opacity-60'
            )}
          />
        );
      })}
    </div>
  );
};

export default AIVoiceWave;
