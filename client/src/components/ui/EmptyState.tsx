import React from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionButton?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, actionButton }) => {
  return (
    <div className="w-full flex flex-col items-center justify-center border border-dashed border-[#2A3347] rounded-xl p-12 text-center bg-[#111827]/40">
      <div className="w-12 h-12 rounded-full bg-slate-800/40 border border-[#2A3347] flex items-center justify-center text-slate-500 mb-4">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0a2 2 0 01-2 2H6a2 2 0 01-2-2m16 0V9a2 2 0 00-2-2H6a2 2 0 00-2 2v2m4+6h.01M16 16h.01"
          />
        </svg>
      </div>
      <h4 className="text-base font-semibold text-white mb-1.5">{title}</h4>
      <p className="text-sm text-slate-400 max-w-xs mx-auto mb-6">{description}</p>
      {actionButton}
    </div>
  );
};

export default EmptyState;
