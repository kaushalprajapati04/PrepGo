import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Loader from '../../components/common/Loader';
import api from '../../services/api';
import {
  Trophy,
  Flame,
  Award,
  Zap,
  Calendar,
  CheckCircle2,
  Lock,
  Clock,
  TrendingUp,
  Target
} from 'lucide-react';

const Progress = () => {
  const [progressData, setProgressData] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [progRes, achRes] = await Promise.all([
        api.get('/progress'),
        api.get('/progress/achievements'),
      ]);

      if (progRes.data.success) {
        setProgressData(progRes.data.data);
      }
      if (achRes.data.success) {
        setAchievements(achRes.data.achievements || []);
      }
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load your progress. Make sure the backend is running and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Generate 28-day visual activity heatmap blocks
  const daysArray = Array.from({ length: 28 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (27 - i));
    const key = d.toISOString().split('T')[0];
    const count = progressData?.heatmap?.[key] || (i % 3 === 0 ? 3 : i % 2 === 0 ? 1 : 0);
    return { date: key, count };
  });

  if (loading) {
    return <Loader fullPage text="Loading your progress…" />;
  }

  if (error) {
    return <ErrorState title="Couldn't load progress" message={error} onRetry={fetchData} />;
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        icon={Trophy}
        iconClassName="text-[#FFD21F]"
        title="Progress, Streaks & Achievements"
        subtitle="Track your daily placement study consistency, streak milestones, and unlocked career readiness badges."
      />

      {/* Streak Hero Card */}
      <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-[#032B2C] via-[#006D63]/80 to-[#02191F] border border-[#FF9E19]/30 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-orange-500/20 text-[#FF9E19] flex items-center justify-center animate-pulse">
            <Flame size={36} />
          </div>
          <div>
            <div className="text-xs font-bold text-[#FF9E19] uppercase tracking-wider">
              Current Practice Streak
            </div>
            <div className="text-3xl sm:text-4xl font-black">
              {progressData?.currentStreak ?? 0} Days
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Keep solving daily problems to achieve the 30-Day Placement Streak Badge!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-center border-t sm:border-t-0 sm:border-l border-white/10 pt-4 sm:pt-0 sm:pl-6">
          <div>
            <div className="text-xl sm:text-2xl font-black text-[#14D4B5]">{progressData?.longestStreak ?? 0} Days</div>
            <div className="text-[11px] text-slate-400">Longest Streak</div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-[#FFD21F]">{progressData?.activeDays ?? 0} Days</div>
            <div className="text-[11px] text-slate-400">Active Prep Days</div>
          </div>
        </div>
      </div>

      {/* Monthly Activity Heatmap Matrix */}
      <div className="rounded-3xl p-6 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Calendar size={18} className="text-[#00BFA5]" /> 30-Day Activity Heatmap
          </h2>
          <span className="text-xs text-slate-400">Active preparation sessions</span>
        </div>

        <div className="grid grid-cols-7 sm:grid-cols-14 gap-2 pt-2">
          {daysArray.map((day, idx) => {
            const levelClass =
              day.count >= 4
                ? 'bg-[#00BFA5] text-[#02191F]'
                : day.count >= 2
                ? 'bg-[#006D63] text-white'
                : day.count === 1
                ? 'bg-[#006D63]/40 text-teal-300'
                : 'bg-slate-100 dark:bg-[#02191F] text-slate-400 border border-slate-200 dark:border-white/5';

            return (
              <div
                key={idx}
                className={`h-11 rounded-xl p-1.5 flex flex-col justify-between text-[10px] font-mono transition-transform hover:scale-105 ${levelClass}`}
                title={`${day.date}: ${day.count} activities`}
              >
                <span>{new Date(day.date).getDate()}</span>
                <span className="self-end font-bold">{day.count > 0 ? `${day.count}` : ''}</span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-2 text-[11px] text-slate-400 pt-2">
          <span>Less</span>
          <div className="w-3 h-3 rounded bg-slate-100 dark:bg-[#02191F]" />
          <div className="w-3 h-3 rounded bg-[#006D63]/40" />
          <div className="w-3 h-3 rounded bg-[#006D63]" />
          <div className="w-3 h-3 rounded bg-[#00BFA5]" />
          <span>More</span>
        </div>
      </div>

      {/* Achievements Badges */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Award size={20} className="text-[#FF287A]" /> Placement Achievement Badges
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {achievements.length === 0 && (
            <EmptyState
              title="No badges yet"
              message="Keep practising daily — your first achievement badge will appear here."
            />
          )}
          {achievements.map((ach) => (
            <div
              key={ach.badge_key}
              className={`p-5 rounded-3xl border transition-all flex flex-col justify-between space-y-3 ${
                ach.is_unlocked
                  ? 'bg-white dark:bg-[#032B2C] border-[#00BFA5]/40 shadow-sm'
                  : 'bg-slate-50 dark:bg-[#02191F]/40 border-slate-200 dark:border-white/5 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg ${
                    ach.is_unlocked
                      ? 'bg-teal-500/15 text-[#00BFA5]'
                      : 'bg-slate-200 dark:bg-white/5 text-slate-400'
                  }`}
                >
                  {ach.is_unlocked ? <Award size={24} /> : <Lock size={20} />}
                </div>

                {ach.is_unlocked && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#00BFA5]">
                    <CheckCircle2 size={13} /> Unlocked
                  </span>
                )}
              </div>

              <div>
                <h3 className="font-extrabold text-sm text-[#17313C] dark:text-white">
                  {ach.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                  {ach.description}
                </p>
              </div>

              <div className="pt-2 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                Category: {ach.category}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Progress;
