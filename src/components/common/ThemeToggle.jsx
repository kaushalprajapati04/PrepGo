import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

const ThemeToggle = ({ className = '' }) => {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDarkMode}
      title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      // Pill ki width fixed rakho: knob 24px + slide 24px + padding 8px = 56px.
      // Pehle width fixed nahi thi, isliye dark mode mein knob pill se bahar
      // nikal jata tha (translate-x-6 = 24px, par pill sirf 32px chaudi thi).
      className={`relative flex items-center w-14 h-8 shrink-0 p-1 rounded-full border transition-all duration-300 ${
        isDarkMode
          ? 'bg-[#032B2C] border-[#006D63] text-teal-400'
          : 'bg-white border-slate-200 text-amber-500 shadow-sm'
      } ${className}`}
    >
      <div
        className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center transition-transform duration-300 ${
          isDarkMode
            ? 'translate-x-6 bg-[#00BFA5] text-[#02191F]'
            : 'translate-x-0 bg-amber-400 text-white'
        }`}
      >
        {isDarkMode ? <Moon size={14} className="fill-current" /> : <Sun size={14} className="fill-current" />}
      </div>
      <div className="absolute inset-0 flex justify-between items-center px-2 pointer-events-none text-xs">
        <Sun size={12} className={!isDarkMode ? 'opacity-0' : 'text-slate-400'} />
        <Moon size={12} className={isDarkMode ? 'opacity-0' : 'text-slate-400'} />
      </div>
    </button>
  );
};

export default ThemeToggle;
