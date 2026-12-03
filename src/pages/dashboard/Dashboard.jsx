import React, { useEffect, useState } from 'react';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Loader from '../../components/common/Loader';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Code,
  Flame,
  FileText,
  Briefcase,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
  Trophy,
  Database,
  Users,
  Video,
  Play
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ovRes, actRes] = await Promise.all([
        api.get('/dashboard/overview'),
        api.get('/dashboard/activity'),
      ]);

      if (ovRes.data.success) {
        setOverview(ovRes.data.data);
      }
      if (actRes.data.success) {
        setActivity(actRes.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your dashboard. Make sure the backend is running on http://localhost:5000 and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return <Loader fullPage text="Loading your dashboard…" />;
  }

  if (error) {
    return <ErrorState title="Couldn't load the dashboard" message={error} onRetry={fetchDashboardData} />;
  }

  const stats = [
    {
      title: 'Coding Questions',
      value: overview?.codingSolved ?? 0,
      sub: 'Solved out of 250+',
      icon: Code,
      color: 'text-teal-400',
      bg: 'bg-teal-500/10',
      border: 'border-teal-500/20',
      path: '/coding',
    },
    {
      title: 'Days Streak',
      value: `${overview?.streakDays ?? 0} Days`,
      sub: 'Active preparation streak',
      icon: Flame,
      color: 'text-orange-400',
      bg: 'bg-orange-500/10',
      border: 'border-orange-500/20',
      path: '/progress',
    },
    {
      title: 'ATS Resume Score',
      value: `${overview?.atsScore ?? 0}%`,
      sub: 'Good placement match',
      icon: FileText,
      color: 'text-pink-400',
      bg: 'bg-pink-500/10',
      border: 'border-pink-500/20',
      path: '/ats',
    },
    {
      title: 'Applications',
      value: overview?.applicationsCount ?? 0,
      sub: `${overview?.interviewsCount ?? 0} upcoming interview`,
      icon: Briefcase,
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10',
      border: 'border-cyan-500/20',
      path: '/tracker',
    },
  ];

  const moduleBars = [
    { name: 'Coding Practice', percent: overview?.modulePercentages?.coding ?? 0, color: 'bg-[#00BFA5]', path: '/coding' },
    { name: 'Aptitude Tests', percent: overview?.modulePercentages?.aptitude ?? 0, color: 'bg-[#FF9E19]', path: '/aptitude' },
    { name: 'SQL Queries', percent: overview?.modulePercentages?.sql ?? 0, color: 'bg-[#FF287A]', path: '/sql' },
    { name: 'Interview Q&A', percent: overview?.modulePercentages?.interview ?? 0, color: 'bg-cyan-400', path: '/interview' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#032B2C] via-[#006D63]/70 to-[#02191F] border border-[#00BFA5]/30 text-white shadow-xl relative overflow-hidden">
        <div className="space-y-2 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-500/30 text-xs font-semibold text-[#14D4B5]">
            <Sparkles size={14} /> Placement Season 2026–27
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'Kaushal'}!
          </h1>
          <p className="text-sm text-slate-300 max-w-xl">
            You're on a <span className="font-bold text-[#FF9E19]">{overview?.streakDays ?? 0}-day streak</span>! Review your progress and practice upcoming technical rounds.
          </p>
        </div>

        <div className="z-10 flex items-center gap-3">
          <Link
            to="/coding"
            className="px-5 py-2.5 rounded-full bg-[#00BFA5] hover:bg-[#14D4B5] text-[#02191F] font-bold text-xs sm:text-sm shadow-md hover:scale-105 transition-all flex items-center gap-1.5"
          >
            Practice Today <Play size={14} className="fill-current" />
          </Link>
          <Link
            to="/resume"
            className="px-4 py-2.5 rounded-full border border-white/20 hover:bg-white/10 text-white font-semibold text-xs sm:text-sm transition-all"
          >
            Update Resume
          </Link>
        </div>
      </div>

      {/* Top 4 Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.title}
              to={s.path}
              className={`p-5 rounded-2xl bg-white dark:bg-[#032B2C] border ${s.border} shadow-sm hover:shadow-md transition-all group flex flex-col justify-between min-w-0`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{s.title}</span>
                <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center ${s.color}`}>
                  <Icon size={18} />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-2xl sm:text-3xl font-extrabold text-[#17313C] dark:text-white">
                  {s.value}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {s.sub}
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Middle Grid: Today's Progress vs Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (5 cols): Overall Preparation Index */}
        <div className="lg:col-span-5 rounded-3xl p-6 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#17313C] dark:text-white flex items-center gap-2">
                <TrendingUp size={18} className="text-[#00BFA5]" /> Preparation Readiness
              </h2>
              <span className="text-xs font-bold text-[#00BFA5] bg-teal-500/10 px-2.5 py-1 rounded-full">
                Active
              </span>
            </div>

            {/* Circular Gauge Representation */}
            <div className="flex items-center justify-center py-4">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-200 dark:text-white/10"
                    strokeWidth="3.8"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-[#00BFA5]"
                    strokeDasharray={`${overview?.overallScore ?? 0}, 100`}
                    strokeWidth="3.8"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-3xl font-black text-[#17313C] dark:text-white">
                    {overview?.overallScore ?? 0}%
                  </span>
                  <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                    Readiness
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Module Bars */}
          <div className="space-y-3 pt-2">
            {moduleBars.map((b) => (
              <div key={b.name} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <Link to={b.path} className="hover:text-[#00BFA5]">{b.name}</Link>
                  <span>{b.percent}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${b.color} transition-all duration-700`}
                    style={{ width: `${b.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column (7 cols): Recent Activity Log */}
        <div className="lg:col-span-7 rounded-3xl p-6 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
            <h2 className="text-base font-bold text-[#17313C] dark:text-white flex items-center gap-2">
              <Clock size={18} className="text-[#FF9E19]" /> Recent Practice Activity
            </h2>
            <Link to="/progress" className="text-xs font-semibold text-[#00BFA5] hover:underline flex items-center gap-1">
              View History <ArrowRight size={12} />
            </Link>
          </div>

          <div className="space-y-3">
            {activity?.recentActivities?.length > 0 ? (
              activity.recentActivities.map((act) => (
                <div
                  key={act._id}
                  className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-[#02191F]/50 border border-slate-200/50 dark:border-white/5"
                >
                  <div className="p-2 rounded-xl bg-teal-500/10 text-[#00BFA5] mt-0.5">
                    <CheckCircle2 size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-[#17313C] dark:text-white">
                      {act.description}
                    </p>
                    <span className="text-[11px] text-slate-400">
                      {new Date(act.created_at).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                title="No recent activity yet"
                message="Solve a question, take a test or update your resume and your activity will show up here."
                actionLabel="Start coding"
                onAction={() => navigate('/coding')}
              />
            )}
          </div>
        </div>
      </div>

      {/* Quick Access Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Link
          to="/coding"
          className="p-4 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 hover:border-[#00BFA5] transition-all text-center group"
        >
          <Code className="mx-auto mb-2 text-[#00BFA5] group-hover:scale-110 transition-transform" size={22} />
          <div className="text-xs font-bold">Coding Bank</div>
          <div className="text-[10px] text-slate-400">250+ Questions</div>
        </Link>

        <Link
          to="/sql"
          className="p-4 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 hover:border-[#FF9E19] transition-all text-center group"
        >
          <Database className="mx-auto mb-2 text-[#FF9E19] group-hover:scale-110 transition-transform" size={22} />
          <div className="text-xs font-bold">SQL Queries</div>
          <div className="text-[10px] text-slate-400">50+ Practice</div>
        </Link>

        <Link
          to="/interview"
          className="p-4 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 hover:border-[#FF287A] transition-all text-center group"
        >
          <Users className="mx-auto mb-2 text-[#FF287A] group-hover:scale-110 transition-transform" size={22} />
          <div className="text-xs font-bold">Interview Prep</div>
          <div className="text-[10px] text-slate-400">150+ Questions</div>
        </Link>

        <Link
          to="/mock"
          className="p-4 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 hover:border-pink-400 transition-all text-center group"
        >
          <Video className="mx-auto mb-2 text-pink-400 group-hover:scale-110 transition-transform" size={22} />
          <div className="text-xs font-bold">Mock Sessions</div>
          <div className="text-[10px] text-slate-400">Simulations</div>
        </Link>

        <Link
          to="/resume"
          className="p-4 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 hover:border-emerald-400 transition-all text-center group"
        >
          <FileText className="mx-auto mb-2 text-emerald-400 group-hover:scale-110 transition-transform" size={22} />
          <div className="text-xs font-bold">Resume Builder</div>
          <div className="text-[10px] text-slate-400">6 Templates</div>
        </Link>

        <Link
          to="/ats"
          className="p-4 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 hover:border-orange-400 transition-all text-center group"
        >
          <Briefcase className="mx-auto mb-2 text-orange-400 group-hover:scale-110 transition-transform" size={22} />
          <div className="text-xs font-bold">ATS Checker</div>
          <div className="text-[10px] text-slate-400">Scan & Match</div>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
