import React from 'react';
import { Inbox } from 'lucide-react';
import Button from './Button';

// Shown when a list has no items.
const EmptyState = ({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  message = 'There are no items to show right now.',
  actionLabel,
  onAction,
  className = '',
}) => (
  <div
    className={`flex flex-col items-center justify-center gap-2 py-10 px-4 text-center ${className}`}
  >
    <div className="w-12 h-12 rounded-2xl bg-[#00BFA5]/10 text-[#00BFA5] flex items-center justify-center">
      <Icon size={22} />
    </div>
    <h3 className="font-bold text-sm sm:text-base text-[#17313C] dark:text-white">
      {title}
    </h3>
    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm">
      {message}
    </p>
    {actionLabel && onAction && (
      <Button variant="outline" size="sm" onClick={onAction} className="mt-1">
        {actionLabel}
      </Button>
    )}
  </div>
);

export default EmptyState;
