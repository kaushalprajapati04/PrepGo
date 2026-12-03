import React from 'react';

// Page header: icon + title + subtitle + actions.
const PageHeader = ({ icon: Icon, iconClassName = 'text-[#00BFA5]', title, subtitle, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0">
    <div className="min-w-0">
      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2 text-[#17313C] dark:text-white break-words">
        {Icon && <Icon className={iconClassName} size={28} aria-hidden="true" />}
        <span className="min-w-0">{title}</span>
      </h1>
      {subtitle && (
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
  </div>
);

export default PageHeader;
