import { type FC } from 'react';
import { getPriorityColor } from '@/lib/utils';

interface PriorityBadgeProps {
  priority: string;
  className?: string;
}

export const PriorityBadge: FC<PriorityBadgeProps> = ({ priority, className }) => {
  const label = priority ? priority.charAt(0).toUpperCase() + priority.slice(1) : 'Unknown';

  return (
    <span
      className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPriorityColor(priority)}${className ? ` ${className}` : ''}`}
    >
      {label}
    </span>
  );
};
