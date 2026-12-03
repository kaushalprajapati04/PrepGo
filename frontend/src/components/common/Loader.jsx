import React from 'react';

export const Spinner = ({ size = 'h-10 w-10', className = '' }) => (
  <div
    role="status"
    aria-label="Loading"
    className={`animate-spin rounded-full border-b-2 border-[#00BFA5] ${size} ${className}`}
  />
);

// Loading state. `fullPage` for a whole-page load, otherwise inline.
const Loader = ({ text = 'Loading…', fullPage = false, className = '' }) => (
  <div
    className={`flex flex-col items-center justify-center gap-3 py-10 text-center ${fullPage ? 'min-h-[60vh]' : ''} ${className}`}
  >
    <Spinner />
    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
      {text}
    </p>
  </div>
);

export default Loader;
