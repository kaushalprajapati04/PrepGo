import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Loader from '../../components/common/Loader';
import api from '../../services/api';
import {
  Building2,
  Search,
  ExternalLink,
  CheckCircle2,
  Users,
  Award,
  ChevronRight,
  Briefcase,
  BookOpen
} from 'lucide-react';

const CompanyPrep = () => {
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCompanies();
  }, [search]);

  const fetchCompanies = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/companies${search ? `?search=${encodeURIComponent(search)}` : ''}`);
      if (res.data.success) {
        setCompanies(res.data.companies || []);
        if (res.data.companies.length > 0 && !selectedCompany) {
          setSelectedCompany(res.data.companies[0]);
        }
      }
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load companies. Make sure the backend is running and try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && companies.length === 0) {
    return <Loader fullPage text="Loading companies…" />;
  }

  if (error && companies.length === 0) {
    return <ErrorState title="Couldn't load companies" message={error} onRetry={fetchCompanies} />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        icon={Building2}
        iconClassName="text-cyan-400"
        title="Company-wise Preparation"
        subtitle="Targeted recruitment patterns, eligibility criteria, interview rounds, and verified experiences for top tech employers."
      />
      {error && (
        <p role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-medium">{error}</p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:min-h-[700px]">
        {/* Left Column (4 cols): Company Directory */}
        <div className="lg:col-span-4 min-w-0 rounded-3xl p-5 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            <input
              type="search"
              aria-label="Search companies"
              placeholder="Search companies (TCS, Google, Amazon)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs focus:outline-none"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {companies.length === 0 && !loading ? (
              <EmptyState
                title="No companies found"
                message="Try a different search term."
                actionLabel="Clear search"
                onAction={() => setSearch('')}
              />
            ) : (
              companies.map((c) => {
              const isSelected = selectedCompany?._id === c._id;
              return (
                <button
                  key={c._id}
                  onClick={() => setSelectedCompany(c)}
                  className={`w-full text-left p-3.5 rounded-2xl text-xs flex items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 font-bold shadow-sm'
                      : 'hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 flex items-center justify-center font-bold text-sm shrink-0">
                      {c.name.charAt(0)}
                    </div>
                    <div className="truncate">
                      <div className="font-bold text-sm truncate">{c.name}</div>
                      <div className="text-[11px] text-slate-400">{c.industry}</div>
                    </div>
                  </div>
                  <ChevronRight size={15} className="text-slate-400 shrink-0" />
                </button>
              );
            })
            )}
          </div>
        </div>

        {/* Right Column (8 cols): Company Details & Recruitment Process */}
        <div className="lg:col-span-8 min-w-0 rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-6 overflow-y-auto">
          {selectedCompany ? (
            <div className="space-y-6">
              {/* Header Profile */}
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center font-black text-2xl">
                    {selectedCompany.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-[#17313C] dark:text-white">
                      {selectedCompany.name}
                    </h2>
                    <p className="text-xs text-slate-400 font-semibold">{selectedCompany.industry}</p>
                  </div>
                </div>

                {selectedCompany.website && (
                  <a
                    href={selectedCompany.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-1.5 rounded-full border border-slate-200 dark:border-white/10 hover:border-[#00BFA5] text-xs font-bold text-[#00BFA5] flex items-center gap-1.5"
                  >
                    Careers Portal <ExternalLink size={12} />
                  </a>
                )}
              </div>

              {/* Company Overview */}
              <div className="space-y-2">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">Overview:</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selectedCompany.description}
                </p>
              </div>

              {/* Recruitment Process Rounds */}
              <div className="space-y-3">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">
                  Recruitment Process Rounds:
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {selectedCompany.recruitment_process?.map((round) => (
                    <div
                      key={round.round_number}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-[#02191F] border border-slate-200/50 dark:border-white/5 space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#00BFA5]">Round {round.round_number}: {round.round_name}</span>
                        <span className="text-[10px] text-slate-400">{round.duration}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-snug">
                        {round.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Eligibility Criteria */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs space-y-2">
                <div className="font-bold text-amber-600 dark:text-amber-400">Eligibility & Academic Criteria:</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-slate-700 dark:text-slate-300">
                  <div>Min CGPA: <strong className="text-[#17313C] dark:text-white">{selectedCompany.eligibility?.min_cgpa}</strong></div>
                  <div>Branches: <strong className="text-[#17313C] dark:text-white">{selectedCompany.eligibility?.allowed_branches?.join(', ')}</strong></div>
                  <div>Backlogs: <strong className="text-[#17313C] dark:text-white">{selectedCompany.eligibility?.backlog_policy}</strong></div>
                </div>
              </div>

              {/* Common Interview Questions */}
              <div className="space-y-2">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">Common Interview Questions:</h3>
                <ul className="list-disc pl-5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  {selectedCompany.common_questions?.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ul>
              </div>

              {/* Interview Experiences */}
              {selectedCompany.interview_experiences?.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">Verified Interview Experience:</h3>
                  {selectedCompany.interview_experiences.map((exp, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-[#02191F] border border-slate-200/50 dark:border-white/5 space-y-2 text-xs"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-800 dark:text-white">{exp.role} ({exp.year})</span>
                        <span className="text-slate-400">{exp.author}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{exp.summary}</p>
                      <div className="text-[11px] text-teal-400 font-semibold">Tip: {exp.tips}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <EmptyState
              title="No company selected"
              message="Select a company from the left directory to view its recruitment process, eligibility and interview experiences."
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanyPrep;
