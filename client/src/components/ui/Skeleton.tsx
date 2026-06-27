import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'rect' | 'circle';
}

export const Skeleton: React.FC<SkeletonProps> = ({ className, variant = 'text' }) => {
  return (
    <div
      className={twMerge(
        clsx(
          'animate-pulse bg-[#1C2333]/70 border border-[#2A3347]/20',
          variant === 'text' && 'h-4 w-full rounded',
          variant === 'rect' && 'h-24 w-full rounded-lg',
          variant === 'circle' && 'h-12 w-12 rounded-full'
        ),
        className
      )}
    />
  );
};

export default Skeleton;
