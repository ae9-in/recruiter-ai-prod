import React, { useState } from 'react';

interface TooltipProps {
  content: string;
  children: React.ReactNode;
}

export const Tooltip: React.FC<TooltipProps> = ({ content, children }) => {
  const [visible, setVisible] = useState(false);

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div className="absolute z-50 px-2 py-1 text-xs font-semibold text-white bg-slate-900 border border-[#2A3347] rounded shadow-lg whitespace-nowrap -top-8 left-1/2 -translate-x-1/2">
          {content}
        </div>
      )}
    </div>
  );
};

export default Tooltip;
