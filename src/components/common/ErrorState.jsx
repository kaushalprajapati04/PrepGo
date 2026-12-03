import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Button from './Button';

// Error state with a retry button.
const ErrorState = ({
  title = "Couldn't load this",
  message = 'Something went wrong while loading. Check that the backend is running on http://localhost:5000 and try again.',
  onRetry,
  retryLabel = 'Try again',
  className = '',
}) => (
  <div
    role="alert"
    className={`flex flex-col items-center justify-center gap-2 py-10 px-4 text-center rounded-3xl bg-white dark:bg-[#032B2C] border border-rose-500/20 shadow-sm ${className}`}
  >
    <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
      <AlertTriangle size={22} />
    </div>
    <h3 className="font-bold text-sm sm:text-base text-[#17313C] dark:text-white">
      {title}
    </h3>
    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md">
      {message}
    </p>
    {onRetry && (
      <Button variant="primary" size="sm" onClick={onRetry} className="mt-1">
        {retryLabel}
      </Button>
    )}
  </div>
);

export default ErrorState;
