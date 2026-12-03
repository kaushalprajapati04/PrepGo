import React, { useState } from 'react';
import Card from '../../components/common/Card';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import {
  Settings as SettingsIcon,
  Moon,
  Sun,
  Bell,
  Download,
  Shield,
  CheckCircle2
} from 'lucide-react';

const Settings = () => {
  const { isDarkMode, toggleTheme } = useTheme();
  const { user } = useAuth();

  // No backend for these yet, so keep them in localStorage.
  const loadPref = (key, fallback) => {
    try {
      const saved = localStorage.getItem(`prepgo_pref_${key}`);
      return saved === null ? fallback : saved === 'true';
    } catch {
      return fallback;
    }
  };
  const [emailAlerts, setEmailAlerts] = useState(() => loadPref('emailAlerts', true));
  const [streakReminders, setStreakReminders] = useState(() => loadPref('streakReminders', true));
  const [deadlineAlerts, setDeadlineAlerts] = useState(() => loadPref('deadlineAlerts', true));
  const [savedMsg, setSavedMsg] = useState('');

  const updatePref = (key, value, setter) => {
    setter(value);
    try {
      localStorage.setItem(`prepgo_pref_${key}`, String(value));
    } catch {
      // storage unavailable (private mode) — the toggle still works in-memory
    }
    setSavedMsg('Preferences saved.');
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl">
      <PageHeader
        icon={SettingsIcon}
        title="Account & Platform Settings"
        subtitle="Customize your PrepGo workspace appearance, notification preferences, and data privacy."
      />
      {savedMsg && (
        <p role="status" className="p-3 rounded-xl bg-teal-500/10 border border-teal-500/20 text-[#00BFA5] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 size={15} /> {savedMsg}
        </p>
      )}

      {/* Theme Preference */}
      <Card className="p-6 sm:p-8 space-y-4">
        <h3 className="font-bold text-sm">Appearance & Theme Mode</h3>
        <p className="text-xs text-slate-400">
          Select between Dark mode and Light mode. Your choice is persisted across browser sessions.
        </p>

        <div className="flex items-center gap-4 pt-2">
          <button
            type="button"
            aria-pressed={isDarkMode}
            onClick={() => { if (!isDarkMode) toggleTheme(); }}
            className={`p-4 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5] ${
              isDarkMode
                ? 'bg-[#00BFA5]/15 border-[#00BFA5] text-[#00BFA5] ring-1 ring-[#00BFA5]/30'
                : 'bg-slate-50 dark:bg-[#02191F] border-slate-200 dark:border-white/10 text-slate-400'
            }`}
          >
            <Moon size={16} /> Dark Theme
          </button>

          <button
            type="button"
            aria-pressed={!isDarkMode}
            onClick={() => { if (isDarkMode) toggleTheme(); }}
            className={`p-4 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5] ${
              !isDarkMode
                ? 'bg-amber-500/15 border-amber-500 text-amber-500 ring-1 ring-amber-500/30'
                : 'bg-slate-50 dark:bg-[#02191F] border-slate-200 dark:border-white/10 text-slate-400'
            }`}
          >
            <Sun size={16} /> Light Theme
          </button>
        </div>
      </Card>

      {/* Notification Preferences */}
      <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
        <h3 className="font-bold text-sm flex items-center gap-2">
          <Bell size={16} className="text-[#FF9E19]" /> Notification Preferences
        </h3>

        <div className="space-y-3 pt-2 text-xs">
          <label className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-[#02191F]/50 border border-slate-200/50 dark:border-white/5 cursor-pointer">
            <div>
              <div className="font-bold text-slate-800 dark:text-white">Upcoming Interview Reminders</div>
              <div className="text-slate-400">Receive in-app alerts 48 hours prior to scheduled interviews.</div>
            </div>
              <input
                type="checkbox"
                checked={deadlineAlerts}
                onChange={(e) => updatePref('deadlineAlerts', e.target.checked, setDeadlineAlerts)}
                className="rounded text-[#00BFA5] focus:ring-[#00BFA5] shrink-0"
                aria-label="Upcoming interview reminders"
              />
          </label>

          <label className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-[#02191F]/50 border border-slate-200/50 dark:border-white/5 cursor-pointer">
            <div>
              <div className="font-bold text-slate-800 dark:text-white">Email Alerts</div>
              <div className="text-slate-400">Receive important placement updates by email.</div>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => updatePref('emailAlerts', e.target.checked, setEmailAlerts)}
              className="rounded text-[#00BFA5] focus:ring-[#00BFA5] shrink-0"
              aria-label="Email alerts"
            />
          </label>

          <label className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-[#02191F]/50 border border-slate-200/50 dark:border-white/5 cursor-pointer">
            <div>
              <div className="font-bold text-slate-800 dark:text-white">Daily Streak Reminders</div>
              <div className="text-slate-400">Get notified if you haven't solved a daily challenge by 8:00 PM.</div>
            </div>
              <input
                type="checkbox"
                checked={streakReminders}
                onChange={(e) => updatePref('streakReminders', e.target.checked, setStreakReminders)}
                className="rounded text-[#00BFA5] focus:ring-[#00BFA5] shrink-0"
                aria-label="Daily streak reminders"
              />
          </label>
        </div>
      </div>

      {/* Academic Project Info Card */}
      <div className="rounded-3xl p-6 sm:p-8 bg-slate-100 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 space-y-2 text-xs text-slate-400">
        <div className="font-bold text-slate-800 dark:text-white text-sm">
          PrepGo Platform — Project Information
        </div>
        <div>Final Year CSE Major Project (Group 165) • Department of Computer Engineering & Applications</div>
        <div>Supervised by: Ms. Ruchi Talwar, Technical Trainer</div>
        <div>Developers: Anshika, Gita Kaushik, Kaushal Kumar Prajapati, Kritika Mishra, Sagar Mishra</div>
      </div>
    </div>
  );
};

export default Settings;
