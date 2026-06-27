import React from 'react';

interface ProgressBarProps {
  value: number; // 0 - 100
  className?: string;
  showLabel?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ value, className = '', showLabel = false }) => {
  const clampedVal = Math.min(100, Math.max(0, value));

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between items-center mb-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          <span>Processing Progress</span>
          <span>{clampedVal}%</span>
        </div>
      )}
      <div className="w-full bg-[#1C2333] rounded-full h-2 overflow-hidden border border-[#2A3347]/50">
        <div
          className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] h-full rounded-full transition-all duration-300 ease-out"
          style={{ width: `${clampedVal}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
