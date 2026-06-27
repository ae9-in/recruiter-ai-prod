import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export type BadgeStatusType =
  | 'pending'
  | 'in-progress'
  | 'completed'
  | 'expired'
  | 'invited'
  | 'shortlist'
  | 'hold'
  | 'reject';

interface BadgeProps {
  status: BadgeStatusType | string;
  className?: string;
  children?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({ status, className, children }) => {
  const normStatus = status.toLowerCase() as BadgeStatusType;

  const styles: Record<BadgeStatusType, string> = {
    pending: 'bg-amber-500/10 text-amber-400 border border-amber-500/25',
    'in-progress': 'bg-blue-500/10 text-blue-400 border border-blue-500/25',
    completed: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25',
    expired: 'bg-rose-950/20 text-rose-500 border border-rose-950/45',
    invited: 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/25',
    shortlist: 'bg-emerald-500 text-white font-semibold',
    hold: 'bg-amber-500 text-white font-semibold',
    reject: 'bg-rose-500 text-white font-semibold',
  };

  const labels: Record<BadgeStatusType, string> = {
    pending: 'Pending',
    'in-progress': 'In Progress',
    completed: 'Completed',
    expired: 'Expired',
    invited: 'Invited',
    shortlist: 'Shortlisted',
    hold: 'On Hold',
    reject: 'Rejected',
  };

  const displayLabel = labels[normStatus] || status;
  const badgeStyle = styles[normStatus] || 'bg-slate-800 text-slate-300';

  return (
    <span
      className={twMerge(
        clsx(
          'inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full',
          badgeStyle,
          className
        )
      )}
    >
      {/* Visual pulse for in-progress statuses */}
      {normStatus === 'in-progress' && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
        </span>
      )}

      {/* Visual dots for pending/completed/expired */}
      {['pending', 'completed', 'expired', 'invited'].includes(normStatus) && (
        <span
          className={clsx(
            'w-1.5 h-1.5 rounded-full',
            normStatus === 'pending' && 'bg-amber-400',
            normStatus === 'completed' && 'bg-emerald-400',
            normStatus === 'expired' && 'bg-rose-500',
            normStatus === 'invited' && 'bg-indigo-400'
          )}
        />
      )}

      {children || displayLabel}
    </span>
  );
};

export default Badge;
