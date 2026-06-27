import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className, hoverEffect = false, ...props }) => {
  return (
    <div
      className={twMerge(
        clsx(
          'bg-[#111827] border border-[#2A3347] rounded-xl p-5 shadow-lg overflow-hidden transition-all duration-250',
          hoverEffect && 'hover:border-[#6366F1]/55 hover:shadow-[0_0_18px_rgba(99,102,241,0.08)]'
        ),
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
