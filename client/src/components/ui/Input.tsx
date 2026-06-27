import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', label, error, ...props }, ref) => {
    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</label>}
        <input
          ref={ref}
          type={type}
          className={twMerge(
            clsx(
              'w-full bg-[#111827] text-[#F1F5F9] border border-[#2A3347] rounded-lg px-4 py-2.5 text-sm transition-all duration-200 outline-none placeholder-slate-500 focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] focus:shadow-[0_0_10px_rgba(99,102,241,0.15)] disabled:opacity-50',
              error && 'border-red-500 focus:border-red-500 focus:ring-red-500/30'
            ),
            className
          )}
          {...props}
        />
        {error && <span className="text-xs text-red-500 font-medium">{error}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
