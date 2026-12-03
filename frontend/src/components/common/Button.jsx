import React from 'react';

// Shared PrepGo button. Variants: primary | gradient | outline | ghost | danger | subtle
const variants = {
  primary:
    'bg-[#00BFA5] hover:bg-[#14D4B5] text-[#02191F] shadow-md disabled:hover:bg-[#00BFA5]',
  gradient:
    'bg-gradient-to-r from-[#FF287A] via-[#FF9E19] to-[#FFD21F] text-[#02191F] shadow-lg disabled:hover:scale-100',
  outline:
    'border border-[#00BFA5]/30 text-[#00BFA5] hover:bg-[#00BFA5]/10 bg-transparent',
  ghost:
    'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 bg-transparent',
  danger: 'bg-rose-500 hover:bg-rose-600 text-white shadow-md',
  subtle:
    'bg-slate-100 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#00BFA5]',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2 text-xs sm:text-sm gap-1.5',
  lg: 'px-6 py-3 text-sm gap-2',
};

const Button = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  children,
  ...props
}) => (
  <button
    type="button"
    disabled={loading || props.disabled}
    className={`inline-flex items-center justify-center rounded-xl font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#02191F] disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
    {...props}
  >
    {loading && (
      <span
        className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"
        aria-hidden="true"
      />
    )}
    {children}
  </button>
);

export default Button;
