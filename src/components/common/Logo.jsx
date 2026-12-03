import React from 'react';
import { Link } from 'react-router-dom';

const Logo = ({ className = '', iconOnly = false, size = 'default' }) => {
  const iconSizes = {
    small: 'w-8 h-8',
    default: 'w-10 h-10',
    large: 'w-12 h-12',
  };

  const textSizes = {
    small: 'text-xl',
    default: 'text-2xl',
    large: 'text-3xl',
  };

  return (
    <Link to="/" className={`inline-flex items-center gap-3 ${className}`}>
      <div className="relative flex-shrink-0 flex items-center justify-center">
        <img
          src="/prepgo-logo.png"
          alt="PrepGo Logo"
          className={`${iconSizes[size] || iconSizes.default} rounded-2xl object-contain drop-shadow-md transition-transform hover:scale-105`}
          onError={(e) => {
            e.target.style.display = 'none';
            if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
          }}
        />
        <div
          style={{ display: 'none' }}
          className={`${iconSizes[size] || iconSizes.default} rounded-2xl bg-gradient-to-tr from-[#00BFA5] via-[#FF9E19] to-[#FF287A] items-center justify-center text-white font-black text-sm shadow-md`}
        >
          🚀
        </div>
      </div>
      {!iconOnly && (
        <span className={`font-extrabold tracking-tight leading-none ${textSizes[size] || textSizes.default}`}>
          <span className="text-[#17313C] dark:text-white">Prep</span>
          <span className="text-[#FF287A]">Go</span>
        </span>
      )}
    </Link>
  );
};

export default Logo;
