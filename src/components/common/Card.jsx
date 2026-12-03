import React from 'react';

// Card shell, same look as the cards on the pages.
const Card = ({ className = '', children, ...props }) => (
  <div
    className={`rounded-3xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm min-w-0 ${className}`}
    {...props}
  >
    {children}
  </div>
);

export default Card;
