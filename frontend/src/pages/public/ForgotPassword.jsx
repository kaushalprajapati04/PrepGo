import React, { useState } from 'react';
import { Field, TextInput } from '../../components/common/Input';
import Button from '../../components/common/Button';
import { Link } from 'react-router-dom';
import Logo from '../../components/common/Logo';
import ThemeToggle from '../../components/common/ThemeToggle';
import api from '../../services/api';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [status, setStatus] = useState({ loading: false, success: false, error: '', token: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError('Enter a valid email address.');
      return;
    }
    setEmailError('');
    setStatus({ loading: true, success: false, error: '', token: '' });

    try {
      const res = await api.post('/auth/forgot-password', { email });
      if (res.data.success) {
        setStatus({
          loading: false,
          success: true,
          error: '',
          token: res.data.resetToken || 'RESET_TOKEN_GENERATED',
        });
      }
    } catch (err) {
      setStatus({
        loading: false,
        success: false,
        error: err.response?.data?.message || 'Failed to request password reset',
        token: '',
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#02191F] text-[#17313C] dark:text-white flex flex-col justify-between p-4 sm:p-6 lg:p-8 transition-colors duration-200">
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between pb-6">
        <Logo size="default" />
        <ThemeToggle />
      </div>

      <div className="max-w-md w-full mx-auto my-auto">
        <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-extrabold tracking-tight">Forgot Password</h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Enter the email address registered with your PrepGo account to receive a reset token.
            </p>
          </div>

          {status.error && (
            <div role="alert" className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs text-center font-medium">
              {status.error}
            </div>
          )}

          {status.success ? (
            <div className="space-y-4 text-center">
              <div className="w-12 h-12 rounded-full bg-teal-500/20 text-[#00BFA5] mx-auto flex items-center justify-center">
                <CheckCircle2 size={24} />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                A secure reset token has been generated for <strong>{email}</strong>.
              </p>
              <div className="p-3 bg-slate-100 dark:bg-[#02191F] rounded-xl text-xs font-mono text-teal-400 break-all select-all">
                Token: {status.token}
              </div>
              <p className="text-xs text-slate-400">
                In a live email deployment, this is sent securely to your inbox. You can now reset your password.
              </p>
              <Link
                to="/login"
                className="block w-full py-2.5 rounded-full bg-[#00BFA5] text-[#02191F] font-bold text-sm"
              >
                Return to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Field id="forgot-email" label="Email Address" error={emailError}>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 text-slate-400 pointer-events-none"><Mail size={16} /></div>
                  <TextInput
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your registered email"
                    error={emailError}
                    className="pl-10"
                  />
                </div>
              </Field>

              <Button type="submit" variant="gradient" size="lg" loading={status.loading} className="w-full rounded-full">
                {status.loading ? 'Generating Reset Token...' : 'Generate Password Reset Token →'}
              </Button>

              <div className="pt-2 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#00BFA5]"
                >
                  <ArrowLeft size={14} /> Back to Login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto text-center pt-8 text-xs text-slate-400">
        PrepGo • Final Year CSE Major Project (Group 165)
      </div>
    </div>
  );
};

export default ForgotPassword;
