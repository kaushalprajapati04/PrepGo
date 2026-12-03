import React, { useState, useEffect } from 'react';
import { Field, TextInput, TextArea, Select } from '../../components/common/Input';
import PageHeader from '../../components/common/PageHeader';
import Modal, { ModalActions } from '../../components/common/Modal';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Loader from '../../components/common/Loader';
import api from '../../services/api';
import {
  Briefcase,
  Plus,
  Search,
  Filter,
  Calendar,
  DollarSign,
  MapPin,
  ExternalLink,
  Edit2,
  Trash2,
  LayoutList,
  Columns,
  CheckCircle2,
  Clock,
  ArrowRight
} from 'lucide-react';

const STAGES = [
  'Applied',
  'Online Assessment',
  'Aptitude',
  'Coding Test',
  'Technical Interview',
  'HR Interview',
  'Offer',
  'Rejected',
];

const ApplicationTracker = () => {
  const [applications, setApplications] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'kanban'
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('All');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [formData, setFormData] = useState({
    company_name: '',
    role: '',
    job_type: 'Full-time',
    job_location: 'Bangalore / Remote',
    salary_package: '8 - 12 LPA',
    stage: 'Applied',
    next_action: 'Prepare for Online Assessment',
    deadline: '',
    notes: '',
  });

  useEffect(() => {
    fetchData();
  }, [search, stageFilter]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (stageFilter !== 'All') params.append('stage', stageFilter);

      const [appRes, anaRes] = await Promise.all([
        api.get(`/applications?${params.toString()}`),
        api.get('/applications/analytics'),
      ]);

      if (appRes.data.success) {
        setApplications(appRes.data.applications || []);
      }
      if (anaRes.data.success) {
        setAnalytics(anaRes.data.analytics);
      }
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load applications. Make sure the backend is running and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingApp(null);
    setFormData({
      company_name: '',
      role: '',
      job_type: 'Full-time',
      job_location: 'Bangalore / Remote',
      salary_package: '8 - 12 LPA',
      stage: 'Applied',
      next_action: 'Wait for assessment update',
      deadline: '',
      notes: '',
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (app) => {
    setEditingApp(app);
    setFormData({
      company_name: app.company_name,
      role: app.role,
      job_type: app.job_type || 'Full-time',
      job_location: app.job_location || '',
      salary_package: app.salary_package || '',
      stage: app.stage || 'Applied',
      next_action: app.next_action || '',
      deadline: app.deadline ? app.deadline.split('T')[0] : '',
      notes: app.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.company_name.trim()) {
      setFormError('Company name is required.');
      return;
    }
    if (!formData.role.trim()) {
      setFormError('Job role is required.');
      return;
    }
    setFormError('');
    setSaving(true);
    try {
      if (editingApp) {
        await api.put(`/applications/${editingApp._id}`, formData);
      } else {
        await api.post('/applications', formData);
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error saving application. Try again.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    setDeleting(true);
    try {
      await api.delete(`/applications/${pendingDeleteId}`);
      setPendingDeleteId(null);
      fetchData();
    } catch (err) {
      setError('Could not delete the application. Try again.');
      setPendingDeleteId(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleStageChange = async (id, newStage) => {
    try {
      await api.put(`/applications/${id}`, { stage: newStage });
      fetchData();
    } catch (e) {
      setError('Could not update the stage. Try again.');
    }
  };

  if (loading && applications.length === 0) {
    return <Loader fullPage text="Loading applications…" />;
  }

  if (error && applications.length === 0) {
    return <ErrorState title="Couldn't load applications" message={error} onRetry={fetchData} />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        icon={Briefcase}
        title="Placement Application Tracker"
        subtitle="Track all campus and off-campus placements, recruitment rounds, and next actions in one centralized pipeline."
        actions={(
          <Button onClick={handleOpenAdd}>
            <Plus size={16} /> Track New Job
          </Button>
        )}
      />
      {error && (
        <p role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-medium">{error}</p>
      )}

      {/* Analytics Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-center">
          <div className="text-2xl font-extrabold text-[#17313C] dark:text-white">{analytics?.total || applications.length}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Total Tracked</div>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-center">
          <div className="text-2xl font-extrabold text-blue-400">{analytics?.applied ?? 0}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Applied</div>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-center">
          <div className="text-2xl font-extrabold text-amber-400">{analytics?.onlineAssessment ?? 0}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Assessments</div>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-center">
          <div className="text-2xl font-extrabold text-pink-400">{analytics?.interview ?? 0}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Interviews</div>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-center">
          <div className="text-2xl font-extrabold text-emerald-400">{analytics?.offers || 0}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Offers</div>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-center">
          <div className="text-2xl font-extrabold text-rose-400">{analytics?.rejected ?? 0}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Archived</div>
        </div>
      </div>

      {/* Filter and View Mode Switcher */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input
              type="search"
              aria-label="Search company or role"
              placeholder="Search company or role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by stage"
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs"
          >
            <option value="All">All Stages</option>
            {STAGES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* View Switcher: List / Kanban */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 self-end sm:self-auto">
          <button
            type="button"
            aria-pressed={viewMode === 'list'}
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              viewMode === 'list'
                ? 'bg-white dark:bg-[#032B2C] text-[#00BFA5] shadow-sm'
                : 'text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LayoutList size={14} /> List View
          </button>
          <button
            type="button"
            aria-pressed={viewMode === 'kanban'}
            onClick={() => setViewMode('kanban')}
            className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              viewMode === 'kanban'
                ? 'bg-white dark:bg-[#032B2C] text-[#00BFA5] shadow-sm'
                : 'text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Columns size={14} /> Kanban Board
          </button>
        </div>
      </div>

      {/* Main View: List View matching project ER Diagram & System Screenshot */}
      {viewMode === 'list' ? (
        applications.length === 0 && !loading ? (
          <EmptyState
            title="No applications tracked yet"
            message="Add your first application to start tracking interviews, offers and deadlines."
            actionLabel="Track New Job"
            onAction={handleOpenAdd}
          />
        ) : (
        <div className="rounded-3xl p-6 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 text-slate-400">
                <th className="py-3 font-bold">Company</th>
                <th className="py-3 font-bold">Role</th>
                <th className="py-3 font-bold">Date Applied</th>
                <th className="py-3 font-bold">Stage</th>
                <th className="py-3 font-bold">Next Action</th>
                <th className="py-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {applications.map((app) => (
                <tr key={app._id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                  <td className="py-3.5 font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-teal-500/10 text-[#00BFA5] flex items-center justify-center font-bold text-xs">
                      {app.company_name.charAt(0)}
                    </div>
                    <span>{app.company_name}</span>
                  </td>
                  <td className="py-3.5 font-semibold text-slate-600 dark:text-slate-300">
                    {app.role}
                  </td>
                  <td className="py-3.5 text-slate-400">
                    {new Date(app.application_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td className="py-3.5">
                    <select
                      aria-label={`Stage for ${app.company_name}`}
                      value={app.stage}
                      onChange={(e) => handleStageChange(app._id, e.target.value)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border focus:outline-none cursor-pointer ${
                        app.stage === 'Offer'
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                          : app.stage === 'Technical Interview' || app.stage === 'HR Interview'
                          ? 'bg-purple-500/15 border-purple-500/30 text-purple-400'
                          : app.stage === 'Online Assessment' || app.stage === 'Aptitude'
                          ? 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                          : app.stage === 'Rejected'
                          ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                          : 'bg-teal-500/15 border-teal-500/30 text-[#00BFA5]'
                      }`}
                    >
                      {STAGES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3.5 text-slate-500 dark:text-slate-300 font-medium">
                    {app.next_action}
                  </td>
                  <td className="py-3.5 text-right space-x-1.5">
                    <button
                      type="button"
                      aria-label={`Edit ${app.company_name} application`}
                      onClick={() => handleOpenEdit(app)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5]"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${app.company_name} application`}
                      onClick={() => setPendingDeleteId(app._id)}
                      className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5]"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )
      ) : (
        /* Kanban View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-4">
          {['Applied', 'Online Assessment', 'Technical Interview', 'Offer'].map((colStage) => {
            const stageApps = applications.filter((a) => a.stage === colStage);
            return (
              <div
                key={colStage}
                className="rounded-3xl p-4 bg-slate-100 dark:bg-[#032B2C]/50 border border-slate-200 dark:border-white/10 space-y-3"
              >
                <div className="flex items-center justify-between font-bold text-xs px-1">
                  <span>{colStage}</span>
                  <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-white/10 text-[10px] flex items-center justify-center font-mono">
                    {stageApps.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {stageApps.length === 0 && (
                    <p className="text-[11px] text-slate-400 text-center py-3">No applications in this stage yet.</p>
                  )}
                  {stageApps.map((a) => (
                    <div
                      key={a._id}
                      className="p-3.5 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-2"
                    >
                      <div className="flex items-start justify-between">
                        <span className="font-extrabold text-xs text-slate-900 dark:text-white">
                          {a.company_name}
                        </span>
                        <button type="button" aria-label={`Edit ${a.company_name} application`} onClick={() => handleOpenEdit(a)} className="text-slate-400 hover:text-slate-900 dark:hover:text-white">
                          <Edit2 size={12} />
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-500">{a.role}</p>
                      <div className="pt-1 text-[10px] text-teal-400 font-semibold truncate">
                        Next: {a.next_action}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingApp ? 'Edit Job Application' : 'Track New Application'}
        wide
        footer={
          <ModalActions
            onCancel={() => setModalOpen(false)}
            onConfirm={() => document.getElementById('tracker-form-submit')?.click()}
            confirmLabel="Save Application"
            loading={saving}
          />
        }
      >
        <form
          onSubmit={handleSubmit}
          className="space-y-3 text-xs"
        >
          {formError && (
            <p role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-medium">{formError}</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field id="tracker-company" label="Company Name *" error={formError && !formData.company_name.trim() ? 'Company name is required.' : ''}>
              <TextInput
                id="tracker-company"
                type="text"
                required
                value={formData.company_name}
                onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
              />
            </Field>
            <Field id="tracker-role" label="Job Role *" error={formError && !formData.role.trim() ? 'Job role is required.' : ''}>
              <TextInput
                id="tracker-role"
                type="text"
                required
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field id="tracker-stage" label="Stage">
              <Select
                id="tracker-stage"
                value={formData.stage}
                onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </Field>
            <Field id="tracker-salary" label="Salary / Package">
              <TextInput
                id="tracker-salary"
                type="text"
                value={formData.salary_package}
                onChange={(e) => setFormData({ ...formData, salary_package: e.target.value })}
              />
            </Field>
          </div>

          <Field id="tracker-next-action" label="Next Action">
            <TextInput
              id="tracker-next-action"
              type="text"
              value={formData.next_action}
              onChange={(e) => setFormData({ ...formData, next_action: e.target.value })}
            />
          </Field>

          <Field id="tracker-notes" label="Notes & Preparation Details">
            <TextArea
              id="tracker-notes"
              rows={3}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </Field>

          <button id="tracker-form-submit" type="submit" className="hidden" aria-hidden="true" tabIndex={-1}>Save</button>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal
        open={!!pendingDeleteId}
        onClose={() => setPendingDeleteId(null)}
        title="Delete this application?"
        footer={
          <ModalActions
            onCancel={() => setPendingDeleteId(null)}
            onConfirm={confirmDelete}
            confirmLabel="Delete application"
            confirmVariant="danger"
            loading={deleting}
          />
        }
      >
        <p>This will permanently remove the tracked application. This cannot be undone.</p>
      </Modal>
    </div>
  );
};

export default ApplicationTracker;
