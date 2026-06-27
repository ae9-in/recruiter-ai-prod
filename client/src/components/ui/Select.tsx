import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, options, ...props }, ref) => {
    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</label>}
        <div className="relative">
          <select
            ref={ref}
            className={twMerge(
              clsx(
                'w-full bg-[#111827] text-[#F1F5F9] border border-[#2A3347] rounded-lg px-4 py-2.5 text-sm transition-all duration-200 outline-none appearance-none cursor-pointer focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] focus:shadow-[0_0_10px_rgba(99,102,241,0.15)] disabled:opacity-50',
                error && 'border-red-500 focus:border-red-500'
              ),
              className
            )}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-[#1C2333]">
                {opt.label}
              </option>
            ))}
          </select>
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
        {error && <span className="text-xs text-red-500 font-medium">{error}</span>}
      </div>
    );
  }
);

Select.displayName = 'Select';
export default Select;
