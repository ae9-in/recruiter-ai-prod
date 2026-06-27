import React, { useEffect, useState } from 'react';

interface ScoreRingProps {
  score: number;
  size?: number;
  label?: string;
  strokeWidth?: number;
}

export const ScoreRing: React.FC<ScoreRingProps> = ({
  score,
  size = 100,
  label,
  strokeWidth = 8,
}) => {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    // Animate score count from 0 to target score
    const duration = 1000; // 1s
    const stepTime = Math.abs(Math.floor(duration / score));
    let start = 0;
    const timer = setInterval(() => {
      start += 1;
      setAnimatedScore(start);
      if (start >= score) {
        clearInterval(timer);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [score]);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  // Determine score color
  const getColor = (val: number): string => {
    if (val < 50) return '#EF4444'; // Red
    if (val < 75) return '#F59E0B'; // Amber
    return '#10B981'; // Green
  };

  const currentColor = getColor(score);

  return (
    <div className="flex flex-col items-center justify-center gap-1.5" style={{ width: size }}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#2A3347"
            strokeWidth={strokeWidth}
          />
          {/* Foreground indicator circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={currentColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.35s' }}
          />
        </svg>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
          <span className="text-xl font-bold leading-none">{animatedScore}</span>
          <span className="text-[10px] text-slate-400 font-medium">/ 100</span>
        </div>
      </div>

      {label && (
        <span className="text-xs font-semibold text-slate-400 text-center truncate w-full uppercase tracking-wider">
          {label}
        </span>
      )}
    </div>
  );
};

export default ScoreRing;
