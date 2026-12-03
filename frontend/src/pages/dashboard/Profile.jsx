import React, { useState, useEffect } from 'react';
import { Field, TextInput, TextArea } from '../../components/common/Input';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  User,
  Mail,
  GraduationCap,
  Building,
  MapPin,
  Lock,
  Save,
  CheckCircle2,
  Shield,
  Tag
} from 'lucide-react';

const Profile = () => {
  const { user, updateUser } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    college: user?.college || 'Department of Computer Engineering & Applications',
    branch: user?.branch || 'Computer Science & Engineering',
    year: user?.year || 'Final Year (2026-27)',
    location: user?.location || 'New Delhi / Bangalore, India',
    bio: user?.bio || 'Aspiring Software Engineer preparing for campus placements.',
    skills: user?.skills ? user.skills.join(', ') : 'Java, C++, Python, React, Node.js, SQL, MongoDB',
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErrors, setProfileErrors] = useState({});
  const [savingPass, setSavingPass] = useState(false);
  const [passMsg, setPassMsg] = useState({ type: '', text: '' });
  const [passErrors, setPassErrors] = useState({});
  const [formSynced, setFormSynced] = useState(false);

  // Sync the form once the user has loaded, so it is not left blank.
  useEffect(() => {
    if (user && !formSynced) {
      setFormData({
        name: user.name || '',
        college: user.college || 'Department of Computer Engineering & Applications',
        branch: user.branch || 'Computer Science & Engineering',
        year: user.year || 'Final Year (2026-27)',
        location: user.location || 'New Delhi / Bangalore, India',
        bio: user.bio || 'Aspiring Software Engineer preparing for campus placements.',
        skills: user.skills ? user.skills.join(', ') : 'Java, C++, Python, React, Node.js, SQL, MongoDB',
      });
      setFormSynced(true);
    }
  }, [user, formSynced]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (formData.name.trim().length < 2) errs.name = 'Enter your full name.';
    if (formData.college.trim().length < 2) errs.college = 'Enter your college / university.';
    setProfileErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setSavingProfile(true);
    setProfileMsg('');

    try {
      const skillsArray = formData.skills.split(',').map((s) => s.trim()).filter(Boolean);
      const res = await api.put('/profile', {
        ...formData,
        skills: skillsArray,
      });

      if (res.data.success) {
        updateUser(res.data.profile);
        setProfileMsg('Profile updated successfully!');
      }
    } catch (err) {
      setProfileMsg('Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!passwords.currentPassword) errs.currentPassword = 'Enter your current password.';
    if (passwords.newPassword.length < 6) errs.newPassword = 'New password must be at least 6 characters.';
    else if (passwords.newPassword === passwords.currentPassword) errs.newPassword = 'New password must be different from the current one.';
    setPassErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setSavingPass(true);
    setPassMsg({ type: '', text: '' });

    try {
      const res = await api.put('/profile/password', passwords);
      if (res.data.success) {
        setPassMsg({ type: 'success', text: 'Password successfully changed!' });
        setPasswords({ currentPassword: '', newPassword: '' });
      }
    } catch (err) {
      setPassMsg({ type: 'error', text: err.response?.data?.message || 'Error updating password' });
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl">
      <PageHeader
        icon={User}
        title="Personal Placement Profile"
        subtitle="Manage your personal academic details, technical skills, and career preferences."
      />

      {/* Main Profile Details Form */}
      <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-6">
        <div className="flex items-center gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
          <div className="w-16 h-16 rounded-2xl bg-[#00BFA5] text-[#02191F] font-black text-2xl flex items-center justify-center shadow-md">
            {formData.name.charAt(0) || 'K'}
          </div>
          <div>
            <h2 className="text-xl font-bold">{formData.name}</h2>
            <p className="text-xs text-slate-400">{user?.email}</p>
          </div>
        </div>

        {profileMsg && (
          <div role="status" className="p-3 rounded-xl bg-teal-500/10 border border-teal-500/20 text-[#00BFA5] text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 size={15} /> {profileMsg}
          </div>
        )}

        <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="profile-name" className="font-semibold text-slate-400">Full Name</label>
              <TextInput
                id="profile-name"
                type="text"
                autoComplete="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                error={profileErrors.name}
              />
              {profileErrors.name && <p role="alert" className="text-[11px] font-medium text-rose-500">{profileErrors.name}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-college" className="font-semibold text-slate-400">College / University</label>
              <TextInput
                id="profile-college"
                type="text"
                value={formData.college}
                onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                error={profileErrors.college}
              />
              {profileErrors.college && <p role="alert" className="text-[11px] font-medium text-rose-500">{profileErrors.college}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="profile-branch" className="font-semibold text-slate-400">Department / Branch</label>
              <TextInput
                id="profile-branch"
                type="text"
                value={formData.branch}
                onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-year" className="font-semibold text-slate-400">Graduation Standing</label>
              <TextInput
                id="profile-year"
                type="text"
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-location" className="font-semibold text-slate-400">Location</label>
              <TextInput
                id="profile-location"
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>
          </div>

          <Field id="profile-skills" label="Core Technical Skills (Comma separated)">
            <TextInput
              id="profile-skills"
              type="text"
              value={formData.skills}
              onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
            />
          </Field>

          <Field id="profile-bio" label="Professional Bio">
            <TextArea
              id="profile-bio"
              rows={3}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="leading-relaxed"
            />
          </Field>

          <div className="pt-2 flex justify-end">
            <Button type="submit" loading={savingProfile} className="rounded-full">
              <Save size={15} /> {savingProfile ? 'Saving...' : 'Save Profile Changes'}
            </Button>
          </div>
        </form>
      </div>

      {/* Change Password Card */}
      <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
        <h3 className="font-bold text-sm flex items-center gap-2">
          <Shield size={16} className="text-amber-400" /> Security & Password Management
        </h3>

        {passMsg.text && (
          <div
            role="status"
            className={`p-3 rounded-xl text-xs font-semibold ${
              passMsg.type === 'success'
                ? 'bg-teal-500/10 border border-teal-500/20 text-[#00BFA5]'
                : 'bg-rose-500/10 border border-rose-500/20 text-rose-400'
            }`}
          >
            {passMsg.text}
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-3 text-xs max-w-md">
          <Field id="profile-current-password" label="Current Password" error={passErrors.currentPassword}>
            <TextInput
              id="profile-current-password"
              type="password"
              autoComplete="current-password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              error={passErrors.currentPassword}
            />
          </Field>

          <Field id="profile-new-password" label="New Password" error={passErrors.newPassword}>
            <TextInput
              id="profile-new-password"
              type="password"
              autoComplete="new-password"
              required
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              error={passErrors.newPassword}
            />
          </Field>

          <Button type="submit" variant="outline" loading={savingPass} className="rounded-full">
            {savingPass ? 'Updating...' : 'Update Password'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
