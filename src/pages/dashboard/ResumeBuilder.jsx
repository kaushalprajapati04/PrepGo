import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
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
  ChevronDown,
  ArrowUp,
  ArrowDown,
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
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [openSection, setOpenSection] = useState('personal');
  const [exporting, setExporting] = useState(false);
  const [latexModalOpen, setLatexModalOpen] = useState(false);
  const [previewScale, setPreviewScale] = useState(1);
  const [previewHeight, setPreviewHeight] = useState(1123);

  const resumePreviewRef = useRef(null);
  const previewContainerRef = useRef(null);
  const editorSectionRef = useRef(null);

  useEffect(() => {
    fetchResumes();
  }, []);

  useEffect(() => {
    const updatePreviewDimensions = () => {
      if (!previewContainerRef.current) return;
      const availableWidth = Math.max(240, previewContainerRef.current.clientWidth - 32);
      const nextScale = Math.min(1, availableWidth / 794);
      setPreviewScale(nextScale);
      if (resumePreviewRef.current) {
        setPreviewHeight(Math.max(1123, resumePreviewRef.current.offsetHeight));
      }
    };

    updatePreviewDimensions();

    const observer = new ResizeObserver(updatePreviewDimensions);
    if (previewContainerRef.current) observer.observe(previewContainerRef.current);
    if (resumePreviewRef.current) observer.observe(resumePreviewRef.current);
    window.addEventListener('resize', updatePreviewDimensions);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updatePreviewDimensions);
    };
  }, [activeResume]);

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
        setResumes((prev) => [res.data.resume, ...prev]);
        setActiveResume(res.data.resume);
        setOpenSection('personal');
        requestAnimationFrame(() => {
          setTimeout(() => {
            editorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 50);
        });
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

  const addArrayItem = (field, emptyItem) => {
    setActiveResume((prev) => ({
      ...prev,
      [field]: [...(prev[field] || []), emptyItem],
    }));
  };

  const updateArrayItem = (field, index, subfield, value) => {
    setActiveResume((prev) => {
      const list = [...(prev[field] || [])];
      if (subfield === null) {
        list[index] = value;
      } else {
        list[index] = { ...list[index], [subfield]: value };
      }
      return { ...prev, [field]: list };
    });
  };

  const removeArrayItem = (field, index) => {
    setActiveResume((prev) => ({
      ...prev,
      [field]: (prev[field] || []).filter((_, i) => i !== index),
    }));
  };

  const moveArrayItem = (field, index, direction) => {
    setActiveResume((prev) => {
      const list = [...(prev[field] || [])];
      const target = index + direction;
      if (target < 0 || target >= list.length) return prev;
      [list[index], list[target]] = [list[target], list[index]];
      return { ...prev, [field]: list };
    });
  };

  const handleSaveResume = async () => {
    if (!activeResume) return;
    setSaving(true);
    setSaveSuccess(false);
    try {
      const res = await api.put(`/resumes/${activeResume._id}`, activeResume);
      if (res.data.success) {
        setResumes((prev) =>
          prev.map((r) => (r._id === activeResume._id ? res.data.resume : r))
        );
        setActionError('');
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2500);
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
        setResumes((prev) => [res.data.resume, ...prev]);
        setActiveResume(res.data.resume);
        setOpenSection('personal');
        requestAnimationFrame(() => {
          setTimeout(() => {
            editorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 50);
        });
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
        onclone: (clonedDoc) => {
          const wrapper = clonedDoc.querySelector('[data-resume-scale-wrapper]');
          if (wrapper) {
            wrapper.style.transform = 'none';
          }
        },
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
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Resume Templates</h2>
          {activeResume && (
            <span className="text-xs text-slate-400">
              Active: <span className="font-bold text-[#00BFA5] capitalize">{activeResume.template || 'classic'}</span>
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {templates.map((tpl) => {
            const isSelected = (activeResume?.template || 'classic') === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleUpdateActiveResume('template', tpl.id)}
                title={tpl.desc}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  isSelected
                    ? 'bg-[#00BFA5]/15 border-[#00BFA5] shadow-sm ring-1 ring-[#00BFA5]'
                    : 'bg-white dark:bg-[#032B2C] border-slate-200 dark:border-white/10 hover:border-slate-300'
                }`}
              >
                <div className="aspect-[3/4] rounded-xl bg-white border border-slate-200 dark:border-white/15 mb-2 p-2.5 flex flex-col gap-1.5 overflow-hidden shadow-inner">
                  {tpl.id === 'modern' && (
                    <>
                      <div className="h-5 rounded bg-[#032B2C] px-1.5 flex items-center">
                        <div className="h-1.5 w-10 rounded bg-[#00BFA5]" />
                      </div>
                      <div className="h-1 w-8 rounded bg-[#00BFA5]/70 mt-1" />
                      <div className="h-1 w-full rounded bg-slate-200" />
                      <div className="h-1 w-4/5 rounded bg-slate-200" />
                      <div className="flex gap-1 mt-1">
                        <span className="h-2 w-5 rounded-full bg-teal-100" />
                        <span className="h-2 w-6 rounded-full bg-teal-100" />
                      </div>
                    </>
                  )}
                  {tpl.id === 'professional' && (
                    <>
                      <div className="border-l-2 border-blue-700 pl-1.5 space-y-1">
                        <div className="h-2 w-12 rounded bg-blue-900" />
                        <div className="h-1 w-9 rounded bg-slate-300" />
                      </div>
                      <div className="h-1 w-10 rounded bg-blue-700/70 mt-1" />
                      <div className="h-1 w-full rounded bg-slate-200" />
                      <div className="h-1 w-5/6 rounded bg-slate-200" />
                    </>
                  )}
                  {tpl.id === 'minimal' && (
                    <>
                      <div className="h-1.5 w-10 rounded bg-slate-800 mt-1" />
                      <div className="h-1 w-14 rounded bg-slate-300" />
                      <div className="h-px w-full bg-slate-200 my-1" />
                      <div className="h-1 w-8 rounded bg-slate-400" />
                      <div className="h-1 w-full rounded bg-slate-200" />
                      <div className="h-1 w-3/4 rounded bg-slate-200" />
                    </>
                  )}
                  {tpl.id === 'academic' && (
                    <>
                      <div className="flex flex-col items-center gap-1 border-b border-slate-300 pb-1.5">
                        <div className="h-1.5 w-12 rounded bg-slate-800" />
                        <div className="h-1 w-14 rounded bg-slate-400" />
                      </div>
                      <div className="h-1 w-10 rounded bg-amber-700/70 mt-1" />
                      <div className="h-1 w-full rounded bg-slate-200" />
                      <div className="h-1 w-4/5 rounded bg-slate-200" />
                    </>
                  )}
                  {tpl.id === 'developer' && (
                    <>
                      <div className="h-5 rounded bg-slate-900 px-1.5 flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        <div className="h-1.5 w-9 rounded bg-emerald-400/80" />
                      </div>
                      <div className="h-1 w-10 rounded bg-emerald-600/80 mt-1" />
                      <div className="h-1 w-full rounded bg-slate-200" />
                      <div className="flex gap-1 mt-1">
                        <span className="h-2 w-6 rounded bg-slate-900" />
                        <span className="h-2 w-5 rounded bg-slate-900" />
                      </div>
                    </>
                  )}
                  {tpl.id === 'classic' && (
                    <>
                      <div className="flex flex-col items-center gap-1 border-b-2 border-slate-900 pb-1.5">
                        <div className="h-2 w-12 rounded bg-slate-900" />
                        <div className="h-1 w-14 rounded bg-slate-400" />
                      </div>
                      <div className="h-1 w-9 rounded bg-slate-800 mt-1" />
                      <div className="h-1 w-full rounded bg-slate-200" />
                      <div className="h-1 w-5/6 rounded bg-slate-200" />
                    </>
                  )}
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
        <div ref={editorSectionRef} className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4 scroll-mt-6">
          {/* Left Column (5 cols): Full Interactive Content Form */}
          <div className="lg:col-span-5 rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-4 self-start">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
              <h3 className="font-extrabold text-sm flex items-center gap-2">
                <Edit3 size={16} className="text-[#00BFA5]" /> Edit Resume Sections
              </h3>
              <div className="flex items-center gap-2">
                {saveSuccess && (
                  <span className="text-[11px] font-bold text-[#00BFA5] flex items-center gap-1">
                    <Check size={13} /> Saved
                  </span>
                )}
                <Button size="sm" loading={saving} onClick={handleSaveResume}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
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

            {/* Section: Personal Info & Summary */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenSection(openSection === 'personal' ? '' : 'personal')}
                className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-200 bg-slate-50/70 dark:bg-[#02191F]/50"
              >
                <span>Personal Info & Summary</span>
                {openSection === 'personal' ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
              </button>
              {openSection === 'personal' && (
                <div className="p-4 space-y-3">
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
                    <input
                      type="text"
                      aria-label="Portfolio URL" placeholder="Portfolio / Website URL"
                      value={activeResume.personal_info?.portfolio || ''}
                      onChange={(e) => handleUpdatePersonalInfo('portfolio', e.target.value)}
                      className="col-span-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="resume-summary" className="text-[11px] font-semibold text-slate-400">Professional Summary</label>
                    <textarea
                      id="resume-summary"
                      rows={3}
                      placeholder="Brief 2-3 sentence summary highlighting your core stack, impact, and career goal..."
                      value={activeResume.summary || ''}
                      onChange={(e) => handleUpdateActiveResume('summary', e.target.value)}
                      className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs leading-relaxed resize-y"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Section: Experience */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenSection(openSection === 'experience' ? '' : 'experience')}
                className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-200 bg-slate-50/70 dark:bg-[#02191F]/50"
              >
                <span>Work Experience ({activeResume.experience?.length || 0})</span>
                {openSection === 'experience' ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
              </button>
              {openSection === 'experience' && (
                <div className="p-4 space-y-3">
                  {(activeResume.experience || []).map((exp, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#00BFA5]">Role #{idx + 1}</span>
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => moveArrayItem('experience', idx, -1)} disabled={idx === 0} className="p-1 text-slate-400 hover:text-white disabled:opacity-30" aria-label="Move up"><ArrowUp size={13} /></button>
                          <button type="button" onClick={() => moveArrayItem('experience', idx, 1)} disabled={idx === activeResume.experience.length - 1} className="p-1 text-slate-400 hover:text-white disabled:opacity-30" aria-label="Move down"><ArrowDown size={13} /></button>
                          <button type="button" onClick={() => removeArrayItem('experience', idx)} className="p-1 text-rose-400 hover:bg-rose-500/10 rounded" aria-label="Remove experience"><Trash2 size={13} /></button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input type="text" placeholder="Job Title / Role" value={exp.role || ''} onChange={(e) => updateArrayItem('experience', idx, 'role', e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs" />
                        <input type="text" placeholder="Company Name" value={exp.company || ''} onChange={(e) => updateArrayItem('experience', idx, 'company', e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs" />
                        <input type="text" placeholder="Location" value={exp.location || ''} onChange={(e) => updateArrayItem('experience', idx, 'location', e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs" />
                        <div className="flex items-center gap-2 px-1">
                          <input id={`exp-cur-${idx}`} type="checkbox" checked={!!exp.current} onChange={(e) => updateArrayItem('experience', idx, 'current', e.target.checked)} className="rounded accent-[#00BFA5]" />
                          <label htmlFor={`exp-cur-${idx}`} className="text-[11px] text-slate-400">Current Role</label>
                        </div>
                        <input type="text" placeholder="Start (e.g. May 2025)" value={exp.start_date || ''} onChange={(e) => updateArrayItem('experience', idx, 'start_date', e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs" />
                        <input type="text" placeholder="End (e.g. Aug 2025)" disabled={!!exp.current} value={exp.current ? 'Present' : (exp.end_date || '')} onChange={(e) => updateArrayItem('experience', idx, 'end_date', e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs disabled:opacity-50" />
                      </div>
                      <textarea rows={2} placeholder="Key responsibilities & measurable impact..." value={exp.description || ''} onChange={(e) => updateArrayItem('experience', idx, 'description', e.target.value)} className="w-full p-2.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs resize-y" />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayItem('experience', { company: '', role: '', location: '', start_date: '', end_date: '', current: false, description: '' })}
                    className="w-full py-2 rounded-xl border border-dashed border-[#00BFA5]/50 text-[#00BFA5] hover:bg-[#00BFA5]/10 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Plus size={14} /> Add Experience
                  </button>
                </div>
              )}
            </div>

            {/* Section: Education */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenSection(openSection === 'education' ? '' : 'education')}
                className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-200 bg-slate-50/70 dark:bg-[#02191F]/50"
              >
                <span>Education ({activeResume.education?.length || 0})</span>
                {openSection === 'education' ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
              </button>
              {openSection === 'education' && (
                <div className="p-4 space-y-3">
                  {(activeResume.education || []).map((edu, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#00BFA5]">Education #{idx + 1}</span>
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => moveArrayItem('education', idx, -1)} disabled={idx === 0} className="p-1 text-slate-400 hover:text-white disabled:opacity-30" aria-label="Move up"><ArrowUp size={13} /></button>
                          <button type="button" onClick={() => moveArrayItem('education', idx, 1)} disabled={idx === activeResume.education.length - 1} className="p-1 text-slate-400 hover:text-white disabled:opacity-30" aria-label="Move down"><ArrowDown size={13} /></button>
                          <button type="button" onClick={() => removeArrayItem('education', idx)} className="p-1 text-rose-400 hover:bg-rose-500/10 rounded" aria-label="Remove education"><Trash2 size={13} /></button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input type="text" placeholder="Institution / University" value={edu.institution || ''} onChange={(e) => updateArrayItem('education', idx, 'institution', e.target.value)} className="col-span-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs" />
                        <input type="text" placeholder="Degree (e.g. B.Tech)" value={edu.degree || ''} onChange={(e) => updateArrayItem('education', idx, 'degree', e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs" />
                        <input type="text" placeholder="Field (e.g. CSE)" value={edu.field_of_study || ''} onChange={(e) => updateArrayItem('education', idx, 'field_of_study', e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs" />
                        <input type="text" placeholder="Start Year (e.g. 2023)" value={edu.start_date || ''} onChange={(e) => updateArrayItem('education', idx, 'start_date', e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs" />
                        <input type="text" placeholder="End Year (e.g. 2027)" value={edu.end_date || ''} onChange={(e) => updateArrayItem('education', idx, 'end_date', e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs" />
                        <input type="text" placeholder="CGPA / Percentage (e.g. 8.9 CGPA)" value={edu.score || ''} onChange={(e) => updateArrayItem('education', idx, 'score', e.target.value)} className="col-span-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs" />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayItem('education', { institution: '', degree: '', field_of_study: '', start_date: '', end_date: '', score: '' })}
                    className="w-full py-2 rounded-xl border border-dashed border-[#00BFA5]/50 text-[#00BFA5] hover:bg-[#00BFA5]/10 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Plus size={14} /> Add Education
                  </button>
                </div>
              )}
            </div>

            {/* Section: Projects */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenSection(openSection === 'projects' ? '' : 'projects')}
                className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-200 bg-slate-50/70 dark:bg-[#02191F]/50"
              >
                <span>Projects ({activeResume.projects?.length || 0})</span>
                {openSection === 'projects' ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
              </button>
              {openSection === 'projects' && (
                <div className="p-4 space-y-3">
                  {(activeResume.projects || []).map((proj, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#00BFA5]">Project #{idx + 1}</span>
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => moveArrayItem('projects', idx, -1)} disabled={idx === 0} className="p-1 text-slate-400 hover:text-white disabled:opacity-30" aria-label="Move up"><ArrowUp size={13} /></button>
                          <button type="button" onClick={() => moveArrayItem('projects', idx, 1)} disabled={idx === activeResume.projects.length - 1} className="p-1 text-slate-400 hover:text-white disabled:opacity-30" aria-label="Move down"><ArrowDown size={13} /></button>
                          <button type="button" onClick={() => removeArrayItem('projects', idx)} className="p-1 text-rose-400 hover:bg-rose-500/10 rounded" aria-label="Remove project"><Trash2 size={13} /></button>
                        </div>
                      </div>
                      <input type="text" placeholder="Project Title" value={proj.title || ''} onChange={(e) => updateArrayItem('projects', idx, 'title', e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs" />
                      <div className="grid grid-cols-2 gap-2">
                        <input type="text" placeholder="Tech Stack (e.g. React, Node.js)" value={proj.technologies || ''} onChange={(e) => updateArrayItem('projects', idx, 'technologies', e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs" />
                        <input type="text" placeholder="Live / GitHub Link" value={proj.link || ''} onChange={(e) => updateArrayItem('projects', idx, 'link', e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs" />
                      </div>
                      <textarea rows={2} placeholder="Describe what you built and the measurable outcome..." value={proj.description || ''} onChange={(e) => updateArrayItem('projects', idx, 'description', e.target.value)} className="w-full p-2.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs resize-y" />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayItem('projects', { title: '', technologies: '', link: '', description: '' })}
                    className="w-full py-2 rounded-xl border border-dashed border-[#00BFA5]/50 text-[#00BFA5] hover:bg-[#00BFA5]/10 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Plus size={14} /> Add Project
                  </button>
                </div>
              )}
            </div>

            {/* Section: Technical Skills */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenSection(openSection === 'skills' ? '' : 'skills')}
                className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-200 bg-slate-50/70 dark:bg-[#02191F]/50"
              >
                <span>Technical Skills ({activeResume.skills?.length || 0})</span>
                {openSection === 'skills' ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
              </button>
              {openSection === 'skills' && (
                <div className="p-4 space-y-3">
                  {(activeResume.skills || []).map((sk, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          placeholder="Category (e.g. Languages)"
                          value={sk.category || ''}
                          onChange={(e) => updateArrayItem('skills', idx, 'category', e.target.value)}
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs font-semibold"
                        />
                        <button type="button" onClick={() => removeArrayItem('skills', idx)} className="p-1 text-rose-400 hover:bg-rose-500/10 rounded" aria-label="Remove skill category"><Trash2 size={13} /></button>
                      </div>
                      <input
                        type="text"
                        placeholder="Comma-separated skills (e.g. Java, Python, JavaScript)"
                        value={(sk.items || []).join(', ')}
                        onChange={(e) =>
                          updateArrayItem(
                            'skills',
                            idx,
                            'items',
                            e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                          )
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayItem('skills', { category: '', items: [] })}
                    className="w-full py-2 rounded-xl border border-dashed border-[#00BFA5]/50 text-[#00BFA5] hover:bg-[#00BFA5]/10 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Plus size={14} /> Add Skill Category
                  </button>
                </div>
              )}
            </div>

            {/* Section: Certifications */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenSection(openSection === 'certifications' ? '' : 'certifications')}
                className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-200 bg-slate-50/70 dark:bg-[#02191F]/50"
              >
                <span>Certifications ({activeResume.certifications?.length || 0})</span>
                {openSection === 'certifications' ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
              </button>
              {openSection === 'certifications' && (
                <div className="p-4 space-y-3">
                  {(activeResume.certifications || []).map((cert, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#00BFA5]">Certification #{idx + 1}</span>
                        <button type="button" onClick={() => removeArrayItem('certifications', idx)} className="p-1 text-rose-400 hover:bg-rose-500/10 rounded" aria-label="Remove certification"><Trash2 size={13} /></button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input type="text" placeholder="Certification Name" value={cert.name || ''} onChange={(e) => updateArrayItem('certifications', idx, 'name', e.target.value)} className="col-span-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs" />
                        <input type="text" placeholder="Issuer (e.g. AWS, Coursera)" value={cert.issuer || ''} onChange={(e) => updateArrayItem('certifications', idx, 'issuer', e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs" />
                        <input type="text" placeholder="Date (e.g. Jan 2026)" value={cert.date || ''} onChange={(e) => updateArrayItem('certifications', idx, 'date', e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs" />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayItem('certifications', { name: '', issuer: '', date: '', url: '' })}
                    className="w-full py-2 rounded-xl border border-dashed border-[#00BFA5]/50 text-[#00BFA5] hover:bg-[#00BFA5]/10 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Plus size={14} /> Add Certification
                  </button>
                </div>
              )}
            </div>

            {/* Section: Achievements & Languages */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenSection(openSection === 'achievements' ? '' : 'achievements')}
                className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-200 bg-slate-50/70 dark:bg-[#02191F]/50"
              >
                <span>Achievements & Languages ({activeResume.achievements?.length || 0})</span>
                {openSection === 'achievements' ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
              </button>
              {openSection === 'achievements' && (
                <div className="p-4 space-y-3">
                  {(activeResume.achievements || []).map((ach, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Achievement (e.g. Solved 400+ LeetCode problems)"
                        value={ach || ''}
                        onChange={(e) => updateArrayItem('achievements', idx, null, e.target.value)}
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs"
                      />
                      <button type="button" onClick={() => removeArrayItem('achievements', idx)} className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded" aria-label="Remove achievement"><Trash2 size={13} /></button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayItem('achievements', '')}
                    className="w-full py-2 rounded-xl border border-dashed border-[#00BFA5]/50 text-[#00BFA5] hover:bg-[#00BFA5]/10 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Plus size={14} /> Add Achievement
                  </button>

                  <div className="pt-2 space-y-1 border-t border-slate-200 dark:border-white/10">
                    <label className="text-[11px] font-semibold text-slate-400">Languages (comma-separated)</label>
                    <input
                      type="text"
                      placeholder="e.g. English (Fluent), Hindi (Native)"
                      value={(activeResume.languages || []).join(', ')}
                      onChange={(e) =>
                        handleUpdateActiveResume(
                          'languages',
                          e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs"
                    />
                  </div>
                </div>
              )}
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

            {/* Printable A4 Paper Preview (Responsive Scaled) */}
            <div
              ref={previewContainerRef}
              className="rounded-3xl p-4 bg-slate-200/50 dark:bg-[#02191F]/40 border border-slate-300 dark:border-white/10 flex justify-center overflow-hidden"
            >
              <div
                style={{
                  width: `${Math.round(794 * previewScale)}px`,
                  height: `${Math.round(previewHeight * previewScale)}px`,
                }}
                className="relative shrink-0"
              >
                <div
                  data-resume-scale-wrapper
                  style={{
                    width: '794px',
                    transform: `scale(${previewScale})`,
                    transformOrigin: 'top left',
                  }}
                >
                  {(() => {
                    const tpl = activeResume.template || 'classic';
                    const info = activeResume.personal_info || {};
                    const contactItems = [info.email, info.phone, info.location].filter(Boolean);
                    const linkItems = [info.linkedin, info.github, info.portfolio].filter(Boolean);

                    const pageClasses = {
                      classic: 'p-10 font-sans space-y-6',
                      modern: 'p-0 font-sans',
                      professional: 'p-10 font-sans space-y-5',
                      minimal: 'p-12 font-sans space-y-6',
                      academic: 'p-10 font-serif space-y-5',
                      developer: 'p-0 font-sans',
                    }[tpl] || 'p-10 font-sans space-y-6';

                    const sectionHeadingClass = {
                      classic: 'font-bold text-xs uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1',
                      modern: 'font-extrabold text-xs uppercase tracking-wider text-[#006D63] border-b-2 border-[#00BFA5] pb-1',
                      professional: 'font-bold text-xs uppercase tracking-wider text-blue-900 border-b-2 border-blue-700/30 pb-1',
                      minimal: 'font-semibold text-[11px] uppercase tracking-[0.2em] text-slate-500 border-b border-slate-200 pb-1',
                      academic: 'font-bold text-xs uppercase tracking-wider text-amber-900 border-b border-amber-800/40 pb-1',
                      developer: 'font-mono font-bold text-xs uppercase tracking-wider text-emerald-700 border-b border-slate-300 pb-1',
                    }[tpl] || 'font-bold text-xs uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1';

                    const accentTextClass = {
                      classic: 'text-teal-700',
                      modern: 'text-[#006D63]',
                      professional: 'text-blue-700',
                      minimal: 'text-slate-500',
                      academic: 'text-amber-800',
                      developer: 'text-emerald-700 font-mono',
                    }[tpl] || 'text-teal-700';

                    const renderSections = () => (
                      <>
                        {/* Summary */}
                        {activeResume.summary && (
                          <div className="space-y-1.5">
                            <h2 className={sectionHeadingClass}>
                              {tpl === 'developer' ? '// Professional Summary' : 'Professional Summary'}
                            </h2>
                            <p className="text-[11px] text-slate-700 leading-relaxed">
                              {activeResume.summary}
                            </p>
                          </div>
                        )}

                        {/* Experience */}
                        {activeResume.experience?.length > 0 && (
                          <div className="space-y-2.5">
                            <h2 className={sectionHeadingClass}>
                              {tpl === 'developer' ? '// Work Experience' : 'Work Experience'}
                            </h2>
                            {activeResume.experience.map((exp, idx) => (
                              <div key={idx} className="space-y-0.5 text-[11px]">
                                <div className="flex justify-between items-start gap-4">
                                  <div>
                                    <span className="font-bold text-slate-900">{exp.role}</span>
                                    {exp.company && (
                                      <span className={`${accentTextClass} font-semibold`}> • {exp.company}</span>
                                    )}
                                    {exp.location && <span className="text-slate-500"> ({exp.location})</span>}
                                  </div>
                                  <div className="text-slate-500 font-medium shrink-0">
                                    {[exp.start_date, exp.current ? 'Present' : exp.end_date].filter(Boolean).join(' – ')}
                                  </div>
                                </div>
                                {exp.description && (
                                  <p className="text-slate-700 leading-relaxed whitespace-pre-line">{exp.description}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Education */}
                        {activeResume.education?.length > 0 && (
                          <div className="space-y-2">
                            <h2 className={sectionHeadingClass}>
                              {tpl === 'developer' ? '// Education' : tpl === 'academic' ? 'Education & Academic Background' : 'Education'}
                            </h2>
                            {activeResume.education.map((edu, idx) => (
                              <div key={idx} className="flex justify-between items-start gap-4 text-[11px]">
                                <div>
                                  <div className="font-bold text-slate-900">{edu.institution}</div>
                                  <div className="text-slate-600">
                                    {[edu.degree, edu.field_of_study].filter(Boolean).join(' in ')}
                                    {edu.score ? ` — ${edu.score}` : ''}
                                  </div>
                                </div>
                                <div className="text-slate-500 font-medium shrink-0">
                                  {[edu.start_date, edu.end_date].filter(Boolean).join(' – ')}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Projects */}
                        {activeResume.projects?.length > 0 && (
                          <div className="space-y-2.5">
                            <h2 className={sectionHeadingClass}>
                              {tpl === 'developer' ? '// Technical Projects' : 'Projects'}
                            </h2>
                            {activeResume.projects.map((proj, idx) => (
                              <div key={idx} className="space-y-0.5 text-[11px]">
                                <div className="flex justify-between items-center gap-4">
                                  <div>
                                    <span className="font-bold text-slate-900">{proj.title}</span>
                                    {proj.link && <span className="text-slate-500 ml-2">({proj.link})</span>}
                                  </div>
                                  {proj.technologies && (
                                    <span className={`${accentTextClass} font-semibold text-right`}>{proj.technologies}</span>
                                  )}
                                </div>
                                <p className="text-slate-700 leading-relaxed whitespace-pre-line">{proj.description}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Skills */}
                        {activeResume.skills?.length > 0 && (
                          <div className="space-y-2">
                            <h2 className={sectionHeadingClass}>
                              {tpl === 'developer' ? '// Tech Stack & Skills' : 'Technical Skills'}
                            </h2>
                            {tpl === 'modern' || tpl === 'developer' ? (
                              <div className="space-y-2">
                                {activeResume.skills.map((sk, idx) => (
                                  <div key={idx} className="text-[11px] flex flex-wrap items-center gap-1.5">
                                    <span className="font-bold text-slate-900 mr-1">{sk.category}:</span>
                                    {sk.items?.map((item, sIdx) => (
                                      <span
                                        key={sIdx}
                                        className={
                                          tpl === 'developer'
                                            ? 'px-2 py-0.5 rounded bg-slate-900 text-emerald-400 font-mono text-[10px]'
                                            : 'px-2.5 py-0.5 rounded-full bg-teal-50 text-[#006D63] border border-teal-200 font-medium text-[10px]'
                                        }
                                      >
                                        {item}
                                      </span>
                                    ))}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              activeResume.skills.map((sk, idx) => (
                                <div key={idx} className="text-[11px]">
                                  <span className="font-bold text-slate-900">{sk.category}: </span>
                                  <span className="text-slate-700">{sk.items?.join(', ')}</span>
                                </div>
                              ))
                            )}
                          </div>
                        )}

                        {/* Certifications */}
                        {activeResume.certifications?.length > 0 && (
                          <div className="space-y-1.5">
                            <h2 className={sectionHeadingClass}>
                              {tpl === 'developer' ? '// Certifications' : 'Certifications'}
                            </h2>
                            {activeResume.certifications.map((cert, idx) => (
                              <div key={idx} className="flex justify-between items-center text-[11px]">
                                <div>
                                  <span className="font-bold text-slate-900">{cert.name}</span>
                                  {cert.issuer && <span className="text-slate-600"> — {cert.issuer}</span>}
                                </div>
                                {cert.date && <span className="text-slate-500 font-medium">{cert.date}</span>}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Achievements */}
                        {activeResume.achievements?.filter(Boolean).length > 0 && (
                          <div className="space-y-1.5">
                            <h2 className={sectionHeadingClass}>
                              {tpl === 'developer' ? '// Key Achievements' : tpl === 'academic' ? 'Honors & Achievements' : 'Key Achievements'}
                            </h2>
                            <ul className="list-disc pl-4 text-[11px] text-slate-700 space-y-0.5">
                              {activeResume.achievements.filter(Boolean).map((ach, idx) => (
                                <li key={idx}>{ach}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Languages */}
                        {activeResume.languages?.filter(Boolean).length > 0 && (
                          <div className="space-y-1">
                            <h2 className={sectionHeadingClass}>
                              {tpl === 'developer' ? '// Languages' : 'Languages'}
                            </h2>
                            <p className="text-[11px] text-slate-700">
                              {activeResume.languages.filter(Boolean).join(' • ')}
                            </p>
                          </div>
                        )}
                      </>
                    );

                    return (
                      <div
                        ref={resumePreviewRef}
                        className={`w-[794px] min-h-[1123px] bg-white text-slate-900 shadow-2xl text-xs ${pageClasses}`}
                      >
                        {/* Template-specific Header */}
                        {tpl === 'modern' && (
                          <>
                            <div className="bg-[#032B2C] text-white px-10 py-8 space-y-2">
                              <h1 className="text-2xl font-black uppercase tracking-wider">
                                {info.full_name || 'Kaushal Kumar Prajapati'}
                              </h1>
                              {contactItems.length > 0 && (
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-200 font-medium">
                                  {contactItems.map((item, i) => (
                                    <React.Fragment key={i}>
                                      {i > 0 && <span className="text-[#00BFA5]">•</span>}
                                      <span>{item}</span>
                                    </React.Fragment>
                                  ))}
                                </div>
                              )}
                              {linkItems.length > 0 && (
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#14D4B5] font-semibold">
                                  {linkItems.map((item, i) => (
                                    <React.Fragment key={i}>
                                      {i > 0 && <span>•</span>}
                                      <span>{item}</span>
                                    </React.Fragment>
                                  ))}
                                </div>
                              )}
                            </div>
                            <div className="p-10 space-y-6">{renderSections()}</div>
                          </>
                        )}

                        {tpl === 'developer' && (
                          <>
                            <div className="bg-slate-900 text-white px-10 py-7 border-b-4 border-emerald-400 space-y-2">
                              <div className="font-mono text-[10px] text-emerald-400">&gt; whoami</div>
                              <h1 className="text-2xl font-mono font-bold tracking-tight">
                                {info.full_name || 'Kaushal Kumar Prajapati'}
                              </h1>
                              {contactItems.length > 0 && (
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-slate-300">
                                  {contactItems.join(' | ')}
                                </div>
                              )}
                              {linkItems.length > 0 && (
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-emerald-400">
                                  {linkItems.join(' | ')}
                                </div>
                              )}
                            </div>
                            <div className="p-10 space-y-6">{renderSections()}</div>
                          </>
                        )}

                        {tpl === 'professional' && (
                          <>
                            <div className="border-l-4 border-blue-700 pl-4 pb-3 border-b border-slate-200 space-y-1.5">
                              <h1 className="text-2xl font-extrabold tracking-tight text-blue-950">
                                {info.full_name || 'Kaushal Kumar Prajapati'}
                              </h1>
                              {contactItems.length > 0 && (
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 font-medium">
                                  {contactItems.join(' • ')}
                                </div>
                              )}
                              {linkItems.length > 0 && (
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-blue-700 font-semibold">
                                  {linkItems.join(' • ')}
                                </div>
                              )}
                            </div>
                            {renderSections()}
                          </>
                        )}

                        {tpl === 'minimal' && (
                          <>
                            <div className="pb-4 border-b border-slate-200 space-y-1.5">
                              <h1 className="text-2xl font-light tracking-wide text-slate-900">
                                {info.full_name || 'Kaushal Kumar Prajapati'}
                              </h1>
                              {contactItems.length > 0 && (
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                                  {contactItems.join('  /  ')}
                                </div>
                              )}
                              {linkItems.length > 0 && (
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600">
                                  {linkItems.join('  /  ')}
                                </div>
                              )}
                            </div>
                            {renderSections()}
                          </>
                        )}

                        {tpl === 'academic' && (
                          <>
                            <div className="border-b border-amber-900/30 pb-4 text-center space-y-1.5">
                              <h1 className="text-2xl font-bold tracking-wide text-slate-900">
                                {info.full_name || 'Kaushal Kumar Prajapati'}
                              </h1>
                              {contactItems.length > 0 && (
                                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-slate-600">
                                  {contactItems.join(' • ')}
                                </div>
                              )}
                              {linkItems.length > 0 && (
                                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-amber-800 font-medium">
                                  {linkItems.join(' • ')}
                                </div>
                              )}
                            </div>
                            {renderSections()}
                          </>
                        )}

                        {tpl === 'classic' && (
                          <>
                            <div className="border-b-2 border-slate-900 pb-4 text-center space-y-1">
                              <h1 className="text-2xl font-black uppercase tracking-wider text-slate-900">
                                {info.full_name || 'Kaushal Kumar Prajapati'}
                              </h1>
                              {contactItems.length > 0 && (
                                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-slate-600 font-medium">
                                  {contactItems.join(' • ')}
                                </div>
                              )}
                              {linkItems.length > 0 && (
                                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-teal-700 font-semibold">
                                  {linkItems.join(' • ')}
                                </div>
                              )}
                            </div>
                            {renderSections()}
                          </>
                        )}
                      </div>
                    );
                  })()}
                </div>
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
      {latexModalOpen && createPortal(
        <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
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
        </div>,
        document.body
      )}
    </div>
  );
};

export default ResumeBuilder;
