import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Code,
  Database,
  Users,
  Video,
  FileText,
  Gauge,
  BarChart3,
  BookOpen,
  Building2,
  Briefcase,
  Trophy,
  LayoutDashboard,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Flame,
  Award,
  ChevronRight,
  ChevronDown,
  HelpCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const [openFaq, setOpenFaq] = useState(0);

  const faqs = [
    {
      q: 'Is PrepGo completely free for students?',
      a: 'Yes, PrepGo was built as a final-year major project to empower college students and job seekers with an integrated preparation suite at zero cost.',
    },
    {
      q: 'How does the code execution sandbox work?',
      a: 'Your algorithm is executed inside a secure, sandboxed runtime that tests against multiple public and hidden test cases, tracking execution time and memory limits.',
    },
    {
      q: 'How does the ATS resume checker score my resume?',
      a: 'It parses your PDF or text, checks for standard sections (Summary, Skills, Education, Experience, Projects), identifies industry keywords, checks formatting metrics, and compares against job descriptions to provide an explainable score and tips.',
    },
  ];

  const featureCards = [
    {
      title: 'Coding Practice',
      desc: '250+ pattern-wise coding questions',
      icon: Code,
      color: 'text-teal-400',
      bg: 'bg-teal-500/10',
      border: 'border-teal-500/20',
      path: '/coding',
    },
    {
      title: 'SQL Practice',
      desc: '50+ SQL questions with query editor',
      icon: Database,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
      path: '/sql',
    },
    {
      title: 'Interview Prep',
      desc: '150+ technical & HR interview questions',
      icon: Users,
      color: 'text-rose-400',
      bg: 'bg-rose-500/10',
      border: 'border-rose-500/20',
      path: '/interview',
    },
    {
      title: 'Mock Interviews',
      desc: 'Practice with real interview simulation',
      icon: Video,
      color: 'text-pink-400',
      bg: 'bg-pink-500/10',
      border: 'border-pink-500/20',
      path: '/mock',
    },
    {
      title: 'Resume Builder',
      desc: 'Create a professional resume easily',
      icon: FileText,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
      path: '/resume',
    },
    {
      title: 'ATS Checker',
      desc: "Check your resume's ATS score & improve",
      icon: Gauge,
      color: 'text-orange-400',
      bg: 'bg-orange-500/10',
      border: 'border-orange-500/20',
      path: '/ats',
    },
    {
      title: 'Aptitude Practice',
      desc: 'Topic-wise aptitude tests & assessments',
      icon: BarChart3,
      color: 'text-rose-400',
      bg: 'bg-rose-500/10',
      border: 'border-rose-500/20',
      path: '/aptitude',
    },
    {
      title: 'Notes & Documents',
      desc: 'Create, save & organize your revision notes',
      icon: BookOpen,
      color: 'text-teal-400',
      bg: 'bg-teal-500/10',
      border: 'border-teal-500/20',
      path: '/notes',
    },
    {
      title: 'Company Prep',
      desc: 'Company-wise resources, patterns & experiences',
      icon: Building2,
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10',
      border: 'border-cyan-500/20',
      path: '/company',
    },
    {
      title: 'Application Tracker',
      desc: 'Track your job applications and interview stages',
      icon: Briefcase,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
      path: '/tracker',
    },
    {
      title: 'Progress & Streaks',
      desc: 'Monitor your practice, streaks and achievements',
      icon: Trophy,
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/10',
      border: 'border-yellow-500/20',
      path: '/progress',
    },
    {
      title: 'Personal Dashboard',
      desc: 'Your complete preparation in one place',
      icon: LayoutDashboard,
      color: 'text-teal-400',
      bg: 'bg-teal-500/10',
      border: 'border-teal-500/20',
      path: '/dashboard',
    },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* Background Glow Accents */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#00BFA5]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-96 h-96 bg-[#FF287A]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Hero Section */}
      <section id="home" className="relative pt-12 pb-20 lg:pt-16 lg:pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Headlines & CTA */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#006D63]/20 border border-[#00BFA5]/30 text-[#00BFA5] text-xs font-semibold tracking-wide">
              <span>🎓</span> Placement Preparation Platform
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15]">
              Prepare • Practice •{' '}
              <span className="text-gradient underline decoration-[#FF9E19]/40 underline-offset-8">
                Get Placed
              </span>
            </h1>

            {/* Supporting Description */}
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Your all-in-one platform for coding, aptitude, interview preparation, resume building, ATS checking, mock interviews and more — all in one place.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <Link
                to={isAuthenticated ? "/dashboard" : "/register"}
                className="px-7 py-3.5 rounded-full bg-[#00BFA5] hover:bg-[#14D4B5] text-[#02191F] font-bold text-base shadow-lg shadow-teal-500/20 hover:scale-[1.02] transition-all flex items-center gap-2"
              >
                Get Started for Free <ArrowRight size={18} />
              </Link>
              <a
                href="#features"
                className="px-6 py-3.5 rounded-full border border-slate-300 dark:border-white/20 text-slate-700 dark:text-white font-semibold text-base hover:bg-slate-100 dark:hover:bg-white/5 transition-all flex items-center gap-2"
              >
                <ChevronDown size={16} className="text-[#00BFA5]" /> Explore Features
              </a>
            </div>

            {/* Checkpoints */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 justify-center lg:justify-start">
              <div className="flex items-center gap-1.5 justify-center lg:justify-start">
                <CheckCircle2 size={16} className="text-[#00BFA5]" /> Learn
              </div>
              <div className="flex items-center gap-1.5 justify-center lg:justify-start">
                <CheckCircle2 size={16} className="text-[#00BFA5]" /> Practice
              </div>
              <div className="flex items-center gap-1.5 justify-center lg:justify-start">
                <CheckCircle2 size={16} className="text-[#00BFA5]" /> Track Progress
              </div>
              <div className="flex items-center gap-1.5 justify-center lg:justify-start">
                <CheckCircle2 size={16} className="text-[#00BFA5]" /> Build Career
              </div>
            </div>
          </div>

          {/* Right Column: Hero Graphic */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="relative w-full max-w-md lg:max-w-none">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-[#032B2C]/40 backdrop-blur-sm p-4">
                <img
                  src="/landing-dark.jpg"
                  alt="PrepGo Platform Preview"
                  className="w-full h-auto rounded-2xl object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Floating Placement Ready Badge */}
              <div className="absolute -top-4 -right-4 bg-white dark:bg-[#032B2C] border border-[#00BFA5]/30 rounded-2xl p-3 shadow-xl flex items-center gap-3 backdrop-blur-md animate-bounce duration-1000">
                <div className="w-10 h-10 rounded-xl bg-teal-500/20 flex items-center justify-center text-[#00BFA5]">
                  <BarChart3 size={20} />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Placement</div>
                  <div className="text-sm font-bold text-[#00BFA5] flex items-center gap-1">
                    Ready <CheckCircle2 size={14} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Header: Everything You Need */}
      <section id="features" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="text-center mb-12 space-y-3">
          <div className="flex items-center justify-center gap-3">
            <span className="h-0.5 w-12 bg-teal-500" />
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Everything You Need for <span className="text-[#FF287A]">Placement Preparation</span>
            </h2>
            <span className="h-0.5 w-12 bg-teal-500" />
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            A cohesive suite of 12 integrated modules designed by final-year students and tech trainers to replace scattered spreadsheets and tabs.
          </p>
        </div>

        {/* 12 Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {featureCards.map((feat) => {
            const Icon = feat.icon;
            return (
              <Link
                key={feat.title}
                to={feat.path}
                className="group relative p-4 rounded-2xl bg-white dark:bg-[#032B2C]/50 border border-slate-200 dark:border-white/10 hover:border-[#00BFA5]/60 hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className={`w-10 h-10 rounded-xl ${feat.bg} flex items-center justify-center ${feat.color} mb-3 group-hover:scale-110 transition-transform`}>
                    <Icon size={20} />
                  </div>
                  <h3 className="text-sm font-bold text-[#17313C] dark:text-white mb-1 group-hover:text-[#00BFA5] transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                    {feat.desc}
                  </p>
                </div>
                <div className="mt-3 flex items-center text-[11px] font-semibold text-[#00BFA5] opacity-0 group-hover:opacity-100 transition-opacity">
                  Explore <ChevronRight size={12} className="ml-0.5" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Stats Pill Banner */}
        <div className="mt-12 rounded-3xl bg-[#032B2C] border border-[#006D63]/50 p-6 shadow-xl text-white">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-white/10">
            <div className="pt-3 md:pt-0">
              <div className="flex items-center justify-center gap-2 text-2xl sm:text-3xl font-extrabold text-[#00BFA5]">
                <Code size={24} /> 250+
              </div>
              <div className="text-xs font-medium text-slate-400 mt-1">Coding Questions</div>
            </div>
            <div className="pt-3 md:pt-0">
              <div className="flex items-center justify-center gap-2 text-2xl sm:text-3xl font-extrabold text-[#FF9E19]">
                <Database size={24} /> 50+
              </div>
              <div className="text-xs font-medium text-slate-400 mt-1">SQL Questions</div>
            </div>
            <div className="pt-3 md:pt-0">
              <div className="flex items-center justify-center gap-2 text-2xl sm:text-3xl font-extrabold text-[#FF287A]">
                <Users size={24} /> 150+
              </div>
              <div className="text-xs font-medium text-slate-400 mt-1">Interview Questions</div>
            </div>
            <div className="pt-3 md:pt-0">
              <div className="flex items-center justify-center gap-2 text-2xl sm:text-3xl font-extrabold text-[#14D4B5]">
                <Trophy size={24} /> 12+
              </div>
              <div className="text-xs font-medium text-slate-400 mt-1">Integrated Tools</div>
            </div>
          </div>
        </div>
      </section>

      {/* How PrepGo Works */}
      <section id="resources" className="py-16 bg-slate-100/60 dark:bg-[#032B2C]/20 border-y border-slate-200 dark:border-white/5 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold">How PrepGo Works</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              A structured 3-phase journey from day 1 of placement season to offer letter.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm relative">
              <div className="text-4xl font-extrabold text-teal-500/20 mb-3">01</div>
              <h3 className="text-lg font-bold mb-2">Build Foundation & Practice</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Work through 250+ pattern-wise DSA problems, execute SQL queries in our isolated sandbox, and practice timed aptitude tests.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm relative">
              <div className="text-4xl font-extrabold text-amber-500/20 mb-3">02</div>
              <h3 className="text-lg font-bold mb-2">Optimize Resume & Rehearse</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Build professional resumes with clean templates, run your resume through our explainable ATS checker, and attend simulated mock interviews.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm relative">
              <div className="text-4xl font-extrabold text-pink-500/20 mb-3">03</div>
              <h3 className="text-lg font-bold mb-2">Track & Get Placed</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Organize every application stage from OA to Offer using the visual Kanban tracker, maintain streaks, and stay disciplined.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Target Recruiters */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h3 className="text-sm font-semibold tracking-wider uppercase text-slate-400 mb-8">
          Targeted Placement Preparation For Top Employers
        </h3>
        <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 opacity-70">
          <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-600 dark:text-slate-300">TCS</span>
          <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-600 dark:text-slate-300">Infosys</span>
          <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-600 dark:text-slate-300">Wipro</span>
          <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-600 dark:text-slate-300">Amazon</span>
          <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-600 dark:text-slate-300">Google</span>
          <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-600 dark:text-slate-300">Microsoft</span>
          <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-600 dark:text-slate-300">Accenture</span>
          <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-600 dark:text-slate-300">Cognizant</span>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-10">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {faqs.map((item, index) => {
            const open = openFaq === index;
            return (
              <div
                key={item.q}
                className="rounded-2xl bg-white dark:bg-[#032B2C]/40 border border-slate-200 dark:border-white/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? -1 : index)}
                  aria-expanded={open}
                  className="w-full flex items-center justify-between gap-3 p-5 text-left font-bold text-base"
                >
                  <span className="flex items-center gap-2">
                    <HelpCircle size={18} className="text-[#00BFA5] shrink-0" /> {item.q}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-[#00BFA5] shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                {open && (
                  <p className="px-5 pb-5 text-sm text-slate-500 dark:text-slate-400 animate-fade-in">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section id="about" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="rounded-3xl bg-gradient-to-r from-[#032B2C] via-[#006D63] to-[#02191F] p-8 sm:p-12 text-center text-white border border-[#00BFA5]/30 shadow-2xl relative overflow-hidden">
          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Start Your Placement Journey Today
            </h2>
            <p className="text-slate-300 text-sm sm:text-base">
              Join thousands of students preparing systematically for placements with PrepGo.
            </p>
            <div className="pt-2">
              <Link
                to={isAuthenticated ? "/dashboard" : "/register"}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-[#FF287A] via-[#FF9E19] to-[#FFD21F] text-[#02191F] font-extrabold text-base shadow-lg hover:scale-105 transition-transform"
              >
                Create Free Account <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
