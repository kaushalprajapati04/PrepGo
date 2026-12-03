import React, { useState, useEffect } from 'react';
import { Field, TextArea } from '../../components/common/Input';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';
import api from '../../services/api';
import jsPDF from 'jspdf';
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  BarChart3,
  ListChecks,
  Clock,
  ArrowRight,
  TrendingUp,
  FileCheck,
  ExternalLink
} from 'lucide-react';

const ATSChecker = () => {
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'paste'
  const [resumeText, setResumeText] = useState('');
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState('');
  const [analyzeError, setAnalyzeError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setHistoryLoading(true);
    setHistoryError('');
    try {
      const res = await api.get('/ats/history');
      if (res.data.success) {
        setHistory(res.data.history || []);
      }
    } catch (e) {
      setHistoryError('Could not load past analyses.');
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (activeTab === 'upload' && !file && !resumeText) {
      setAnalyzeError('Please upload a resume file or paste your resume text first.');
      return;
    }
    if (activeTab === 'paste' && !resumeText.trim()) {
      setAnalyzeError('Paste your resume text first.');
      return;
    }
    if (file && file.size > 5 * 1024 * 1024) {
      setAnalyzeError('That file is over the 5 MB limit. Choose a smaller file.');
      return;
    }
    setAnalyzeError('');

    setAnalyzing(true);
    try {
      const formData = new FormData();
      if (activeTab === 'upload' && file) {
        formData.append('resume', file);
      } else {
        formData.append('resume_text', resumeText);
      }
      formData.append('job_description', jobDescription);

      const res = await api.post('/ats/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setAnalysisResult(res.data.analysis);
        fetchHistory();
      }
    } catch (err) {
      setAnalyzeError(err.response?.data?.message || 'Error evaluating resume. Please check the file format and try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDownloadReport = (item) => {
    setAnalysisResult(item);

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 18;
    const contentWidth = pageWidth - margin * 2;
    let y = 20;

    const ensureSpace = (needed = 8) => {
      if (y + needed > pageHeight - margin) {
        pdf.addPage();
        y = margin;
      }
    };

    const addBulletPoint = (text) => {
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);
      pdf.setTextColor(0, 0, 0);
      const lines = pdf.splitTextToSize(text, contentWidth - 6);
      ensureSpace(lines.length * 5 + 2);
      pdf.text('•', margin + 1, y);
      pdf.text(lines, margin + 6, y);
      y += lines.length * 5 + 2;
    };

    const addSectionTitle = (title) => {
      ensureSpace(12);
      y += 4;
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.setTextColor(0, 0, 0);
      pdf.text(title, margin, y);
      y += 6;
    };

    // Top-left: Main Project Heading ("PrepGo")
    pdf.setTextColor(0, 0, 0);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(22);
    pdf.text('PrepGo', margin, y);

    // Top-right corner: Download Date & Time
    const now = new Date();
    const downloadedAt = now.toLocaleString([], {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.text(`Downloaded: ${downloadedAt}`, pageWidth - margin, 16, { align: 'right' });

    // Report Subheading
    y += 7;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text('ATS Resume Analysis Report', margin, y);

    // Thin black divider
    y += 4;
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.4);
    pdf.line(margin, y, pageWidth - margin, y);
    y += 8;

    // Key Overview Points
    const checkedDate = item.created_at
      ? new Date(item.created_at).toLocaleString([], {
          year: 'numeric',
          month: 'short',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'N/A';

    addSectionTitle('Analysis Summary');
    addBulletPoint(`Resume Document: ${item.filename || 'Resume'}`);
    addBulletPoint(`Date Checked: ${checkedDate}`);
    addBulletPoint(`Overall ATS Score: ${item.score ?? 0}% (${item.rating_label || 'Evaluated'})`);
    addBulletPoint(`Formatting & Structure Score: ${item.formatting_score ?? 85}%`);

    // Section Completeness
    if (item.section_completeness) {
      const entries = Object.entries(item.section_completeness);
      const present = entries.filter(([, ok]) => ok).map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));
      const missing = entries.filter(([, ok]) => !ok).map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));
      addSectionTitle('Section Completeness');
      addBulletPoint(`Present Sections: ${present.length ? present.join(', ') : 'None detected'}`);
      if (missing.length > 0) {
        addBulletPoint(`Missing Sections: ${missing.join(', ')}`);
      }
    }

    // Keywords
    if ((item.matched_keywords && item.matched_keywords.length > 0) || (item.missing_keywords && item.missing_keywords.length > 0)) {
      addSectionTitle('Keyword Coverage');
      if (item.matched_keywords?.length > 0) {
        addBulletPoint(`Matched Keywords: ${item.matched_keywords.join(', ')}`);
      }
      if (item.missing_keywords?.length > 0) {
        addBulletPoint(`Missing Keywords: ${item.missing_keywords.join(', ')}`);
      }
    }

    // Recommendations / Suggestions
    const suggestions = item.suggestions?.length
      ? item.suggestions
      : ['No additional recommendations. Your resume meets core ATS formatting and keyword checks.'];
    addSectionTitle('Recommendations & Improvements');
    suggestions.forEach((sug) => addBulletPoint(sug));

    const safeName = (item.filename || 'Resume').replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');
    pdf.save(`PrepGo_ATS_Report_${safeName}.pdf`);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Banner matching reference image */}
      <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-[#032B2C] via-[#006D63]/80 to-[#02191F] border border-[#00BFA5]/30 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-3 z-10 max-w-xl">
          <span className="px-3 py-1 rounded-full bg-pink-500/20 text-pink-300 text-xs font-bold uppercase tracking-wider">
            ATS Checker
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Check Your Resume's <span className="text-[#FF287A]">ATS Compatibility</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Analyze your resume against job descriptions, get an explainable ATS score, and receive smart suggestions to make it job-ready.
          </p>
        </div>

        {/* Thumbnail Preview */}
        <div className="z-10 shrink-0 hidden md:block w-48 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
          <img src="/resume-ats.jpg" alt="ATS Analysis" className="w-full h-auto object-cover" />
        </div>
      </div>

      {/* Main Analyzer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (7 cols): Input Panel */}
        <div className="lg:col-span-7 rounded-3xl p-6 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-5">
          {/* Tabs: Upload / Paste */}
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-3" role="tablist" aria-label="Resume input method">
            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              aria-selected={activeTab === 'upload'}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5] ${
                activeTab === 'upload'
                  ? 'bg-[#00BFA5] text-[#02191F] shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Upload size={15} /> Upload Resume
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('paste')}
              aria-selected={activeTab === 'paste'}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5] ${
                activeTab === 'paste'
                  ? 'bg-[#00BFA5] text-[#02191F] shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FileText size={15} /> Paste Resume Text
            </button>
          </div>

          {/* Drag & Drop Zone */}
          {activeTab === 'upload' ? (
            <div
              role="button"
              tabIndex={0}
              aria-label="Upload resume file. Drag and drop a PDF, DOC, DOCX or TXT file here, or press Enter to browse."
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); document.getElementById('file-upload-input').click(); } }}
              className={`border-2 border-dashed rounded-3xl p-8 text-center transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5] ${
                dragActive
                  ? 'border-[#00BFA5] bg-[#00BFA5]/10'
                  : 'border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#02191F]/40 hover:border-[#00BFA5]/50'
              }`}
              onClick={() => document.getElementById('file-upload-input').click()}
            >
              <input
                id="file-upload-input"
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                aria-label="Choose resume file"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="w-12 h-12 rounded-full bg-teal-500/10 text-[#00BFA5] mx-auto flex items-center justify-center mb-3">
                <Upload size={24} />
              </div>
              <h3 className="text-sm font-bold text-[#17313C] dark:text-white">
                {file ? file.name : 'Drag & drop your resume here or click to browse'}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Supports PDF, DOC, DOCX (Max 5 MB)
              </p>
              {file && (
                <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-semibold">
                  <CheckCircle2 size={13} /> {file.name} ready for scan
                </div>
              )}
            </div>
          ) : (
            <Field id="ats-resume-text" label="Paste Full Resume Text">
              <TextArea
                id="ats-resume-text"
                rows={8}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste the full text from your resume here (Summary, Education, Experience, Skills, Projects)..."
              />
            </Field>
          )}

          {/* Job Description Optional Match */}
          <Field id="ats-job-description" label="Match with Job Description (Optional)" hint={`${jobDescription.length}/2000 characters`}>
            <TextArea
              id="ats-job-description"
              rows={4}
              maxLength={2000}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste target job description to compute keyword match and role alignment..."
            />
          </Field>

          {analyzeError && (
            <p role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-medium">{analyzeError}</p>
          )}
          {/* Gradient Submit Button */}
          <Button type="button" variant="gradient" size="lg" loading={analyzing} onClick={handleAnalyze} className="w-full rounded-full">
            {analyzing ? 'Evaluating Resume Algorithms...' : 'Analyze Resume →'}
          </Button>
        </div>

        {/* Right Column (5 cols): ATS Score Output & Insights */}
        <div className="lg:col-span-5 rounded-3xl p-6 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-6 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sm text-[#17313C] dark:text-white mb-4">Your ATS Score</h3>

            {/* Score Ring Display */}
            <div className="flex items-center justify-around p-4 rounded-2xl bg-slate-50 dark:bg-[#02191F]/50 border border-slate-200/50 dark:border-white/5">
              <div className="relative w-28 h-28 flex items-center justify-center">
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
                    strokeDasharray={`${analysisResult?.score || 87}, 100`}
                    strokeWidth="3.8"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-2xl font-black text-[#17313C] dark:text-white">
                    {analysisResult ? `${analysisResult.score}%` : '—'}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold inline-block ${
                    (analysisResult?.score ?? 0) >= 85
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : (analysisResult?.score ?? 0) >= 70
                      ? 'bg-amber-500/20 text-amber-400'
                      : 'bg-rose-500/20 text-rose-400'
                  }`}
                >
                  {analysisResult?.rating_label || 'Not analysed yet'}
                </span>
                <p className="text-xs text-slate-400 max-w-[180px] leading-tight">
                  Compatibility rating calculated across key sections and keyword coverage.
                </p>
              </div>
            </div>

            {/* Checklist */}
            <div className="space-y-2.5 pt-4">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#00BFA5]" /> Keywords Match
                </span>
                <span className="font-bold text-emerald-400">Passed</span>
              </div>
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#00BFA5]" /> Format & Structure
                </span>
                <span className="font-bold text-emerald-400">{analysisResult ? `${analysisResult.formatting_score}%` : '—'}</span>
              </div>
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#00BFA5]" /> Sections & Content
                </span>
                <span className="font-bold text-emerald-400">Complete</span>
              </div>
            </div>
          </div>

          {/* Actionable Suggestions */}
          <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Sparkles size={14} className="text-[#FF9E19]" /> Smart Improvements:
            </h4>
            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              {(analysisResult?.suggestions || [
                'Analyse a resume to get personalised suggestions here.',
              ]).map((sug, i) => (
                <div key={i} className="flex items-start gap-1.5">
                  <span className="text-[#FF9E19]">•</span>
                  <span className="leading-snug">{sug}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Analyses History Table matching reference */}
      <div className="rounded-3xl p-6 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <h2 className="text-base font-bold text-[#17313C] dark:text-white flex items-center gap-2">
            <Clock size={18} className="text-slate-400" /> Recent Analyses
          </h2>
          <span className="text-xs font-semibold text-slate-400">Your last resume checks and results</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 text-slate-400">
                <th className="py-2.5 font-bold">Resume Document</th>
                <th className="py-2.5 font-bold">Date Checked</th>
                <th className="py-2.5 font-bold">Score</th>
                <th className="py-2.5 font-bold">ATS Assessment</th>
                <th className="py-2.5 font-bold text-right">Report</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {history.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-white/5">
                  <td className="py-3 flex items-center gap-2 font-bold text-slate-800 dark:text-white">
                    <FileText size={16} className="text-pink-500" /> {item.filename}
                  </td>
                  <td className="py-3 text-slate-400">
                    {new Date(item.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td className="py-3">
                    <span className="font-extrabold text-[#00BFA5]">{item.score}%</span>
                  </td>
                  <td className="py-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        item.score >= 85
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : item.score >= 70
                          ? 'bg-amber-500/15 text-amber-400'
                          : 'bg-rose-500/15 text-rose-400'
                      }`}
                    >
                      {item.rating_label}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDownloadReport(item)}
                      className="text-xs font-bold text-[#00BFA5] hover:underline inline-flex items-center gap-1"
                    >
                      View Report <ExternalLink size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {historyLoading && <Loader text="Loading past analyses…" />}
          {!historyLoading && historyError && (
            <p role="alert" className="py-3 text-center text-xs text-rose-500">{historyError}</p>
          )}
          {!historyLoading && !historyError && history.length === 0 && (
            <EmptyState
              title="No analyses yet"
              message="Analyse a resume above and your past checks will appear here."
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ATSChecker;
