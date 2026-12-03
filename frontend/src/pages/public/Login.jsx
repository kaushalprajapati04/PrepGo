import React, { useState } from 'react';
import { Field, TextInput } from '../../components/common/Input';
import Button from '../../components/common/Button';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Logo from '../../components/common/Logo';
import ThemeToggle from '../../components/common/ThemeToggle';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('kaushal@prepgo.edu');
  const [password, setPassword] = useState('Password123!');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!email.trim()) errs.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = 'Enter a valid email address.';
    if (!password) errs.password = 'Password is required.';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;
    setLoading(true);

    try {
      const res = await login(email, password);
      if (res.success) {
        navigate('/dashboard');
      } else {
        setError(res.message || 'Invalid email or password');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    try {
      setLoading(true);
      await googleLogin({
        email: 'kaushal@prepgo.edu',
        name: 'Kaushal Kumar Prajapati',
      });
      navigate('/dashboard');
    } catch (err) {
      setError('Google authentication encountered an issue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#02191F] text-[#17313C] dark:text-white flex flex-col justify-between p-4 sm:p-6 lg:p-8 transition-colors duration-200">
      {/* Top Bar with Logo and Theme Toggle */}
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between pb-6">
        <Logo size="default" />
        <div className="flex items-center gap-3">
          <ThemeToggle />
        </div>
      </div>

      {/* Main Login Split View */}
      <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center my-auto">
        {/* Left Column: Branding & Illustration */}
        <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
          <div className="hidden lg:block">
            <Logo size="large" />
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            Prepare Today for Your{' '}
            <span className="text-gradient underline decoration-[#FF9E19]/40 underline-offset-8">
              Dream Tech Job
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-lg mx-auto lg:mx-0">
            An Integrated Placement Preparation and Career Readiness Platform
          </p>

          {/* Placement Illustration */}
          <div className="relative mx-auto lg:mx-0 max-w-md">
            <div className="rounded-3xl overflow-hidden border border-white/10 shadow-xl bg-[#032B2C]/40 backdrop-blur-sm p-4">
              <img
                src="/login-dark.jpg"
                alt="Student Preparation Graphic"
                className="w-full h-auto rounded-2xl object-cover hover:scale-[1.02] transition-transform"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Login Card */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-md rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-2xl space-y-6">
            <div className="text-center space-y-1">
              <h2 className="text-2xl font-extrabold tracking-tight">
                Welcome to <span className="text-[#17313C] dark:text-white">Prep</span><span className="text-[#FF287A]">Go</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Sign in to continue your preparation
              </p>
            </div>

            {/* Tab Pill: Login / Sign Up */}
            <div className="flex rounded-full bg-slate-100 dark:bg-[#02191F] p-1 border border-slate-200 dark:border-white/10">
              <button
                type="button"
                className="flex-1 py-2 text-xs sm:text-sm font-bold rounded-full bg-[#00BFA5] text-[#02191F] shadow-sm transition-all"
              >
                Login
              </button>
              <Link
                to="/register"
                className="flex-1 py-2 text-xs sm:text-sm font-semibold text-center text-slate-600 dark:text-slate-400 hover:text-[#00BFA5] transition-all"
              >
                Sign Up
              </Link>
            </div>

            {/* Error Message */}
            {error && (
              <div role="alert" className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs text-center font-medium">
                {error}
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <Field id="login-email" label="Email Address" error={fieldErrors.email}>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 text-slate-400 pointer-events-none">
                    <Mail size={16} />
                  </div>
                  <TextInput
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    error={fieldErrors.email}
                    className="pl-10"
                  />
                </div>
              </Field>

              {/* Password */}
              <Field id="login-password" label="Password" error={fieldErrors.password}>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 text-slate-400 pointer-events-none">
                    <Lock size={16} />
                  </div>
                  <TextInput
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    error={fieldErrors.password}
                    className="pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5] rounded"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </Field>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600 dark:text-slate-400">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 dark:border-white/20 text-[#00BFA5] focus:ring-[#00BFA5]"
                  />
                  Remember me
                </label>
                <Link
                  to="/forgot-password"
                  className="font-medium text-[#00BFA5] hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* Gradient Login Submit Button */}
              <Button type="submit" variant="gradient" size="lg" loading={loading} className="w-full rounded-full">
                {loading ? 'Signing in...' : 'Login →'}
              </Button>
            </form>

            {/* Divider */}
            <div className="relative flex items-center justify-center">
              <div className="border-t border-slate-200 dark:border-white/10 w-full" />
              <span className="bg-white dark:bg-[#032B2C] px-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                Or continue with
              </span>
            </div>

            {/* Google OAuth Button */}
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleAuth}
                className="w-full py-2.5 rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#02191F] hover:bg-slate-100 dark:hover:bg-white/5 font-semibold text-xs sm:text-sm text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2.5 shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5] disabled:opacity-50"
              >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
              Continue with Google
            </button>

            {/* Bottom Register Link */}
            <p className="text-center text-xs text-slate-500 dark:text-slate-400">
              Don't have an account?{' '}
              <Link to="/register" className="font-bold text-[#00BFA5] hover:underline">
                Sign Up
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Footer copyright */}
      <div className="max-w-7xl w-full mx-auto text-center pt-8 text-xs text-slate-400">
        PrepGo • Final Year CSE Major Project (Group 165) • Prepare • Practice • Get Placed
      </div>
    </div>
  );
};

export default Login;
