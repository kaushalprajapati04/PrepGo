import React from 'react';

const baseInput =
  'w-full px-3.5 py-2.5 rounded-xl border bg-slate-50 dark:bg-[#02191F] text-sm text-[#17313C] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00BFA5]/50 transition-all';

// Labelled form field with an inline error message.
export const Field = ({ id, label, error, hint, children, className = '' }) => (
  <div className={`space-y-1.5 ${className}`}>
    {label && (
      <label htmlFor={id} className="text-xs font-semibold text-slate-600 dark:text-slate-300">
        {label}
      </label>
    )}
    {children}
    {hint && !error && <p className="text-[11px] text-slate-400">{hint}</p>}
    {error && (
      <p id={`${id}-error`} role="alert" className="text-[11px] font-medium text-rose-500">
        {error}
      </p>
    )}
  </div>
);

export const TextInput = ({ id, error, className = '', ...props }) => (
  <input
    id={id}
    aria-invalid={!!error}
    aria-describedby={error ? `${id}-error` : undefined}
    className={`${baseInput} ${error ? 'border-rose-500 focus:ring-rose-500/50' : 'border-slate-200 dark:border-white/10'} ${className}`}
    {...props}
  />
);

export const TextArea = ({ id, error, className = '', ...props }) => (
  <textarea
    id={id}
    aria-invalid={!!error}
    aria-describedby={error ? `${id}-error` : undefined}
    className={`${baseInput} resize-y ${error ? 'border-rose-500 focus:ring-rose-500/50' : 'border-slate-200 dark:border-white/10'} ${className}`}
    {...props}
  />
);

export const Select = ({ id, error, className = '', children, ...props }) => (
  <select
    id={id}
    aria-invalid={!!error}
    aria-describedby={error ? `${id}-error` : undefined}
    className={`${baseInput} ${error ? 'border-rose-500 focus:ring-rose-500/50' : 'border-slate-200 dark:border-white/10'} ${className}`}
    {...props}
  >
    {children}
  </select>
);

export const inputClassName = baseInput;
