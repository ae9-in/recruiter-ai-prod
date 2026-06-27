import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  headers: string[];
  children: React.ReactNode;
}

export const Table: React.FC<TableProps> = ({ headers, children, className, ...props }) => {
  return (
    <div className="w-full overflow-x-auto border border-[#2A3347] rounded-xl bg-[#111827]">
      <table className={twMerge(clsx('w-full border-collapse text-left text-sm text-slate-300'), className)} {...props}>
        <thead>
          <tr className="border-b border-[#2A3347] bg-[#1C2333]/50">
            {headers.map((h, idx) => (
              <th key={idx} className="px-6 py-4 font-semibold text-xs text-slate-400 uppercase tracking-wider">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#2A3347]/60">{children}</tbody>
      </table>
    </div>
  );
};

interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  children: React.ReactNode;
}

export const TableRow: React.FC<TableRowProps> = ({ children, className, ...props }) => {
  return (
    <tr
      className={twMerge(
        clsx(
          'transition-all duration-150 hover:bg-[#1C2333]/30 relative border-l-2 border-l-transparent hover:border-l-[#6366F1]'
        ),
        className
      )}
      {...props}
    >
      {children}
    </tr>
  );
};

export const TableCell: React.FC<React.TdHTMLAttributes<HTMLTableCellElement>> = ({
  children,
  className,
  ...props
}) => {
  return (
    <td className={twMerge('px-6 py-4.5 align-middle text-slate-300', className)} {...props}>
      {children}
    </td>
  );
};
