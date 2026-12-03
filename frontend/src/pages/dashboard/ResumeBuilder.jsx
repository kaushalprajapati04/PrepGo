import React, { useState, useEffect, useRef } from 'react';
import Modal, { ModalActions } from '../../components/common/Modal';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Loader from '../../components/common/Loader';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  FileText,
  Plus,
  Download,
  Trash2,
  Copy,
  Edit3,
  Check,
  Eye,
  Sparkles,
  Printer,
  ChevronRight,
  Code
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const templates = [
  { id: 'classic', name: 'Classic', desc: 'Standard single-column layout for engineering campus placements.' },
  { id: 'modern', name: 'Modern', desc: 'Clean header banner with prominent skills badges.' },
  { id: 'professional', name: 'Professional', desc: 'Accent blue dividers tailored for corporate enterprise roles.' },
  { id: 'minimal', name: 'Minimal', desc: 'Distraction-free typographic resume with generous white space.' },
  { id: 'academic', name: 'Academic', desc: 'Highlights coursework, research, and technical achievements.' },
  { id: 'developer', name: 'Developer', desc: 'Terminal & code inspired accents emphasizing GitHub and stacks.' },
];

const ResumeBuilder = () => {
  const { user } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [activeResume, setActiveResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [latexModalOpen, setLatexModalOpen] = useState(false);

  const resumePreviewRef = useRef(null);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/resumes');
      if (res.data.success) {
        setResumes(res.data.resumes || []);
        if (res.data.resumes.length > 0) {
          setActiveResume(res.data.resumes[0]);
        }
      }
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load your resumes. Make sure the backend is running and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateResume = async () => {
    try {
      const res = await api.post('/resumes', {
        title: `Resume_${new Date().toLocaleDateString().replace(/\//g, '-')}`,
        template: 'classic',
      });
      if (res.data.success) {
        setResumes([res.data.resume, ...resumes]);
        setActiveResume(res.data.resume);
      }
    } catch (e) {
      setActionError('Could not create a resume. Try again.');
    }
  };

  const handleUpdateActiveResume = (field, value) => {
    setActiveResume((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleUpdatePersonalInfo = (subfield, value) => {
    setActiveResume((prev) => ({
      ...prev,
      personal_info: {
        ...prev.personal_info,
        [subfield]: value,
      },
    }));
  };

  const handleSaveResume = async () => {
    if (!activeResume) return;
    setSaving(true);
    try {
      const res = await api.put(`/resumes/${activeResume._id}`, activeResume);
      if (res.data.success) {
        setResumes((prev) =>
          prev.map((r) => (r._id === activeResume._id ? res.data.resume : r))
        );
        setActionError('');
      }
    } catch (e) {
      setActionError('Could not save the resume. Try again.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteResume = async () => {
    if (!pendingDeleteId) return;
    setDeleting(true);
    try {
      await api.delete(`/resumes/${pendingDeleteId}`);
      const updated = resumes.filter((r) => r._id !== pendingDeleteId);
      setResumes(updated);
      if (activeResume?._id === pendingDeleteId) {
        setActiveResume(updated[0] || null);
      }
      setPendingDeleteId(null);
    } catch (err) {
      setActionError('Could not delete the resume. Try again.');
      setPendingDeleteId(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleDuplicateResume = async (id, e) => {
    e.stopPropagation();
    try {
      const res = await api.post(`/resumes/${id}/duplicate`);
      if (res.data.success) {
        setResumes([res.data.resume, ...resumes]);
        setActiveResume(res.data.resume);
      }
    } catch (err) {
      setActionError('Could not duplicate the resume. Try again.');
    }
  };

  const handleExportPDF = async () => {
    if (!resumePreviewRef.current) return;
    setExporting(true);

    try {
      const element = resumePreviewRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${activeResume.title || 'Resume'}.pdf`);
    } catch (e) {
      console.error('PDF Export error:', e);
    } finally {
      setExporting(false);
    }
  };

  if (loading && resumes.length === 0) {
    return <Loader fullPage text="Loading your resumes…" />;
  }

  if (error && resumes.length === 0) {
    return <ErrorState title="Couldn't load resumes" message={error} onRetry={fetchResumes} />;
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Banner matching uploaded design */}
      <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-[#032B2C] via-[#006D63]/80 to-[#02191F] border border-[#00BFA5]/30 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-3 z-10 max-w-xl">
          <span className="px-3 py-1 rounded-full bg-pink-500/20 text-pink-300 text-xs font-bold uppercase tracking-wider">
            Resume Builder
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Create Your Professional Resume with <span className="text-gradient">PrepGo</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Build, edit and manage your resumes using placement-optimized templates or open the LaTeX code view.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={handleCreateResume}
              className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#FF287A] to-[#FF9E19] text-white font-extrabold text-xs sm:text-sm shadow-md hover:scale-105 transition-all flex items-center gap-1.5"
            >
              Create New Resume <Plus size={16} />
            </button>
            <button
              onClick={() => setLatexModalOpen(true)}
              className="px-5 py-2.5 rounded-full border border-white/20 hover:bg-white/10 text-white font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition-all"
            >
              <Code size={15} /> Open LaTeX Editor
            </button>
          </div>
        </div>

        {/* Banner Graphic Thumbnail */}
        <div className="z-10 shrink-0 hidden md:block w-48 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
          <img src="/resume-ats.jpg" alt="Resume Builder" className="w-full h-auto object-cover" />
        </div>
      </div>

      {error && (
        <p role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-medium">{error}</p>
      )}
      {actionError && (
        <p role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-medium">{actionError}</p>
      )}

      {/* My Resumes List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#17313C] dark:text-white">My Resumes</h2>
          <span className="text-xs text-slate-400 font-semibold">{resumes.length} Saved Resumes</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {resumes.length === 0 && !loading && (
            <EmptyState
              title="No resumes yet"
              message="Create your first resume — pick a template and start filling in your details."
              actionLabel="Create resume"
              onAction={handleCreateResume}
            />
          )}
          {resumes.map((r) => {
            const isSelected = activeResume?._id === r._id;
            return (
              <div
                key={r._id}
                onClick={() => setActiveResume(r)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-[#00BFA5]/10 border-[#00BFA5] shadow-md ring-1 ring-[#00BFA5]/40'
                    : 'bg-white dark:bg-[#032B2C] border-slate-200 dark:border-white/10 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <div className="w-10 h-10 rounded-xl bg-pink-500/10 text-[#FF287A] flex items-center justify-center shrink-0">
                    <FileText size={20} />
                  </div>
                  <div className="truncate">
                    <h3 className="font-bold text-xs sm:text-sm truncate">{r.title}</h3>
                    <p className="text-[11px] text-slate-400">
                      Updated {new Date(r.updatedAt || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={(e) => handleDuplicateResume(r._id, e)}
                    aria-label={`Duplicate ${r.title}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5]"
                    title="Duplicate"
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setPendingDeleteId(r._id); }}
                    aria-label={`Delete ${r.title}`}
                    className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5]"
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Resume Templates Picker */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold">Resume Templates</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {templates.map((tpl) => {
            const isSelected = activeResume?.template === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleUpdateActiveResume('template', tpl.id)}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  isSelected
                    ? 'bg-[#00BFA5]/15 border-[#00BFA5] shadow-sm ring-1 ring-[#00BFA5]'
                    : 'bg-white dark:bg-[#032B2C] border-slate-200 dark:border-white/10 hover:border-slate-300'
                }`}
              >
                <div className="aspect-[3/4] rounded-xl bg-slate-100 dark:bg-[#02191F] border border-dashed border-slate-300 dark:border-white/10 mb-2 flex items-center justify-center text-xs font-mono font-bold text-slate-400">
                  {tpl.name}
                </div>
                <div className="text-xs font-bold flex items-center justify-between">
                  <span>{tpl.name}</span>
                  {isSelected && <Check size={14} className="text-[#00BFA5]" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Split Editor & Live Preview */}
      {activeResume ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
          {/* Left Column (5 cols): Content Form */}
          <div className="lg:col-span-5 rounded-3xl p-6 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
              <h3 className="font-extrabold text-sm flex items-center gap-2">
                <Edit3 size={16} className="text-[#00BFA5]" /> Edit Resume Sections
              </h3>
              <Button size="sm" loading={saving} onClick={handleSaveResume}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>

            {/* Title */}
            <div className="space-y-1">
              <label htmlFor="resume-title" className="text-xs font-semibold text-slate-400">Resume Document Title</label>
              <input
                id="resume-title"
                type="text"
                value={activeResume.title}
                onChange={(e) => handleUpdateActiveResume('title', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs"
              />
            </div>

            {/* Personal Info */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Personal Information</h4>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  aria-label="Full Name" placeholder="Full Name"
                  value={activeResume.personal_info?.full_name || ''}
                  onChange={(e) => handleUpdatePersonalInfo('full_name', e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs"
                />
                <input
                  type="email"
                  aria-label="Email" placeholder="Email"
                  value={activeResume.personal_info?.email || ''}
                  onChange={(e) => handleUpdatePersonalInfo('email', e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs"
                />
                <input
                  type="text"
                  aria-label="Phone" placeholder="Phone"
                  value={activeResume.personal_info?.phone || ''}
                  onChange={(e) => handleUpdatePersonalInfo('phone', e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs"
                />
                <input
                  type="text"
                  aria-label="Location" placeholder="Location"
                  value={activeResume.personal_info?.location || ''}
                  onChange={(e) => handleUpdatePersonalInfo('location', e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs"
                />
                <input
                  type="text"
                  aria-label="LinkedIn URL" placeholder="LinkedIn URL"
                  value={activeResume.personal_info?.linkedin || ''}
                  onChange={(e) => handleUpdatePersonalInfo('linkedin', e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs"
                />
                <input
                  type="text"
                  aria-label="GitHub URL" placeholder="GitHub URL"
                  value={activeResume.personal_info?.github || ''}
                  onChange={(e) => handleUpdatePersonalInfo('github', e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs"
                />
              </div>
            </div>

            {/* Summary */}
            <div className="space-y-1 pt-2">
              <label htmlFor="resume-summary" className="text-xs font-semibold text-slate-400">Professional Summary</label>
              <textarea
                id="resume-summary"
                rows={3}
                value={activeResume.summary || ''}
                onChange={(e) => handleUpdateActiveResume('summary', e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs leading-relaxed resize-none"
              />
            </div>

            {/* Experience preview / notes */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-semibold text-slate-400">Technical Projects & Experience</label>
              <p className="text-[11px] text-slate-500">
                All sections (Education, Projects, Skills) are synchronized dynamically with your live resume view on the right.
              </p>
            </div>
          </div>

          {/* Right Column (7 cols): Clean A4 Resume Live Preview */}
          <div className="lg:col-span-7 flex flex-col space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                <Eye size={15} className="text-[#00BFA5]" /> Live A4 Resume Preview
              </div>
              <Button size="sm" loading={exporting} onClick={handleExportPDF}>
                <Download size={14} /> {exporting ? 'Generating PDF...' : 'Download PDF'}
              </Button>
            </div>

            {/* Printable A4 Paper Preview */}
            <div className="rounded-3xl p-4 bg-slate-200/50 dark:bg-[#02191F]/40 border border-slate-300 dark:border-white/10 overflow-x-auto flex justify-center">
              <div
                ref={resumePreviewRef}
                className="w-[210mm] min-h-[297mm] p-10 bg-white text-slate-900 shadow-2xl space-y-6 text-xs font-sans"
                style={{ minWidth: '210mm' }}
              >
                {/* Header */}
                <div className="border-b-2 border-slate-900 pb-4 text-center space-y-1">
                  <h1 className="text-2xl font-black uppercase tracking-wider text-slate-900">
                    {activeResume.personal_info?.full_name || 'Kaushal Kumar Prajapati'}
                  </h1>
                  <div className="flex items-center justify-center gap-3 text-[11px] text-slate-600 font-medium">
                    <span>{activeResume.personal_info?.email}</span>
                    <span>•</span>
                    <span>{activeResume.personal_info?.phone}</span>
                    <span>•</span>
                    <span>{activeResume.personal_info?.location}</span>
                  </div>
                  <div className="flex items-center justify-center gap-3 text-[11px] text-teal-700 font-semibold">
                    <span>{activeResume.personal_info?.linkedin}</span>
                    <span>•</span>
                    <span>{activeResume.personal_info?.github}</span>
                  </div>
                </div>

                {/* Summary */}
                {activeResume.summary && (
                  <div className="space-y-1">
                    <h2 className="font-bold text-xs uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
                      Professional Summary
                    </h2>
                    <p className="text-[11px] text-slate-700 leading-relaxed">
                      {activeResume.summary}
                    </p>
                  </div>
                )}

                {/* Education */}
                <div className="space-y-2">
                  <h2 className="font-bold text-xs uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
                    Education
                  </h2>
                  {activeResume.education?.map((edu, idx) => (
                    <div key={idx} className="flex justify-between items-start text-[11px]">
                      <div>
                        <div className="font-bold text-slate-900">{edu.institution}</div>
                        <div className="text-slate-600">{edu.degree} — {edu.score}</div>
                      </div>
                      <div className="text-slate-500 font-medium">{edu.start_date} – {edu.end_date}</div>
                    </div>
                  ))}
                </div>

                {/* Projects */}
                <div className="space-y-2">
                  <h2 className="font-bold text-xs uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
                    Projects
                  </h2>
                  {activeResume.projects?.map((proj, idx) => (
                    <div key={idx} className="space-y-0.5 text-[11px]">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-900">{proj.title}</span>
                        <span className="text-teal-700 font-semibold">{proj.technologies}</span>
                      </div>
                      <p className="text-slate-700 leading-relaxed">{proj.description}</p>
                    </div>
                  ))}
                </div>

                {/* Skills */}
                <div className="space-y-2">
                  <h2 className="font-bold text-xs uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
                    Technical Skills
                  </h2>
                  {activeResume.skills?.map((sk, idx) => (
                    <div key={idx} className="text-[11px]">
                      <span className="font-bold text-slate-900">{sk.category}: </span>
                      <span className="text-slate-700">{sk.items?.join(', ')}</span>
                    </div>
                  ))}
                </div>

                {/* Achievements */}
                {activeResume.achievements?.length > 0 && (
                  <div className="space-y-1">
                    <h2 className="font-bold text-xs uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
                      Key Achievements
                    </h2>
                    <ul className="list-disc pl-4 text-[11px] text-slate-700 space-y-0.5">
                      {activeResume.achievements.map((ach, idx) => (
                        <li key={idx}>{ach}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <EmptyState
          title="No resume selected"
          message="Create a resume or pick one from the list above to edit it here."
          actionLabel="Create resume"
          onAction={handleCreateResume}
        />
      )}

      {/* Delete confirmation */}
      <Modal
        open={!!pendingDeleteId}
        onClose={() => setPendingDeleteId(null)}
        title="Delete this resume?"
        footer={
          <ModalActions
            onCancel={() => setPendingDeleteId(null)}
            onConfirm={confirmDeleteResume}
            confirmLabel="Delete resume"
            confirmVariant="danger"
            loading={deleting}
          />
        }
      >
        <p>This will permanently delete the resume and its contents. This cannot be undone.</p>
      </Modal>

      {/* LaTeX Editor Modal */}
      {latexModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Code size={18} className="text-[#00BFA5]" /> LaTeX Resume Code Template
              </h3>
              <button type="button" aria-label="Close LaTeX editor" onClick={() => setLatexModalOpen(false)} className="text-slate-400 hover:text-slate-900 dark:hover:text-white px-1">✕</button>
            </div>
            <textarea
              readOnly
              rows={12}
              className="w-full p-4 font-mono text-xs bg-[#02191F] text-emerald-400 rounded-2xl resize-none focus:outline-none"
              value={`\\documentclass[letterpaper,11pt]{article}
\\usepackage{latexsym}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{marvosym}
\\usepackage[usenames,dvipsnames]{color}
\\usepackage{verbatim}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{fancyhdr}

\\begin{document}
\\begin{center}
    \\textbf{\\Huge \\scshape ${activeResume?.personal_info?.full_name || 'Kaushal Kumar Prajapati'}} \\\\ \\vspace{1pt}
    \\small ${activeResume?.personal_info?.phone} $|$ \\href{mailto:${activeResume?.personal_info?.email}}{${activeResume?.personal_info?.email}} $|$ 
    \\href{https://${activeResume?.personal_info?.linkedin}}{${activeResume?.personal_info?.linkedin}} $|$
    \\href{https://${activeResume?.personal_info?.github}}{${activeResume?.personal_info?.github}}
\\end{center}
\\section{Education}
\\textbf{${activeResume?.education?.[0]?.institution || 'College of Engineering'}} \\hfill ${activeResume?.education?.[0]?.start_date} - ${activeResume?.education?.[0]?.end_date} \\\\
${activeResume?.education?.[0]?.degree || 'B.Tech CSE'} (CGPA: 8.9)
\\end{document}`}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setLatexModalOpen(false)}
                className="px-5 py-2 rounded-full bg-[#00BFA5] text-[#02191F] font-bold text-xs"
              >
                Close Editor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeBuilder;
