import React, { useState } from 'react';
import { Field, TextInput } from '../../components/common/Input';
import Button from '../../components/common/Button';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Logo from '../../components/common/Logo';
import ThemeToggle from '../../components/common/ThemeToggle';
import { User, Mail, Lock, Eye, EyeOff, GraduationCap, Building } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    college: 'Department of Computer Engineering & Applications',
    branch: 'B.Tech Computer Science & Engineering',
    year: 'Final Year',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const errs = {};
    if (formData.name.trim().length < 2) errs.name = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) errs.email = 'Enter a valid email address.';
    if (formData.password.length < 6) errs.password = 'Password must be at least 6 characters long.';
    if (formData.password !== formData.confirmPassword) errs.confirmPassword = 'Passwords do not match. Please re-enter.';
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);

    try {
      const res = await register(formData);
      if (res.success) {
        navigate('/dashboard');
      } else {
        setError(res.message || 'Registration failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error occurred during registration');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#02191F] text-[#17313C] dark:text-white flex flex-col justify-between p-4 sm:p-6 lg:p-8 transition-colors duration-200">
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between pb-6">
        <Logo size="default" />
        <ThemeToggle />
      </div>

      <div className="max-w-xl w-full mx-auto my-auto py-8">
        <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-2xl space-y-6">
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-extrabold tracking-tight">
              Create Your <span className="text-[#17313C] dark:text-white">Prep</span><span className="text-[#FF287A]">Go</span> Account
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Join students preparing for placements with integrated practice modules
            </p>
          </div>

          <div className="flex rounded-full bg-slate-100 dark:bg-[#02191F] p-1 border border-slate-200 dark:border-white/10">
            <Link
              to="/login"
              className="flex-1 py-2 text-xs sm:text-sm font-semibold text-center text-slate-600 dark:text-slate-400 hover:text-[#00BFA5] transition-all"
            >
              Login
            </Link>
            <button
              type="button"
              className="flex-1 py-2 text-xs sm:text-sm font-bold rounded-full bg-[#00BFA5] text-[#02191F] shadow-sm transition-all"
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div role="alert" className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs text-center font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field id="register-name" label="Full Name" error={fieldErrors.name}>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-slate-400 pointer-events-none"><User size={16} /></div>
                <TextInput
                  id="register-name"
                  type="text"
                  name="name"
                  autoComplete="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Kaushal Kumar Prajapati"
                  error={fieldErrors.name}
                  className="pl-10"
                />
              </div>
            </Field>

            <Field id="register-email" label="Email Address" error={fieldErrors.email}>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-slate-400 pointer-events-none"><Mail size={16} /></div>
                <TextInput
                  id="register-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="e.g. student@college.edu"
                  error={fieldErrors.email}
                  className="pl-10"
                />
              </div>
            </Field>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="register-password" label="Password" error={fieldErrors.password}>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 text-slate-400 pointer-events-none"><Lock size={16} /></div>
                  <TextInput
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="new-password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min 6 characters"
                    error={fieldErrors.password}
                    className="pl-10 pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute right-3 text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5] rounded"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </Field>

              <Field id="register-confirm-password" label="Confirm Password" error={fieldErrors.confirmPassword}>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 text-slate-400 pointer-events-none"><Lock size={16} /></div>
                  <TextInput
                    id="register-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    autoComplete="new-password"
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Repeat password"
                    error={fieldErrors.confirmPassword}
                    className="pl-10"
                  />
                </div>
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="register-branch" label="Branch / Specialization">
                <TextInput
                  id="register-branch"
                  type="text"
                  name="branch"
                  value={formData.branch}
                  onChange={handleChange}
                />
              </Field>

              <Field id="register-year" label="Graduation Year">
                <TextInput
                  id="register-year"
                  type="text"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                />
              </Field>
            </div>

            <Button type="submit" variant="gradient" size="lg" loading={loading} className="w-full rounded-full">
              {loading ? 'Creating Account...' : 'Register for PrepGo →'}
            </Button>
          </form>

          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[#00BFA5] hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto text-center pt-8 text-xs text-slate-400">
        PrepGo • Final Year CSE Major Project (Group 165)
      </div>
    </div>
  );
};

export default Register;
