import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChange, className }) => {
  return (
    <div className={twMerge('flex border-b border-[#2A3347] gap-6 overflow-x-auto', className)}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={clsx(
              'flex items-center gap-2 pb-3.5 text-sm font-semibold tracking-wide border-b-2 transition-all relative outline-none',
              isActive
                ? 'border-[#6366F1] text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            )}
          >
            {tab.icon && <span className={clsx('w-4 h-4', isActive ? 'text-[#6366F1]' : 'text-slate-400')}>{tab.icon}</span>}
            {tab.label}
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#6366F1] shadow-[0_0_8px_#6366F1]" />
            )}
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;
