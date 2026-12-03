import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import Logo from '../components/common/Logo';
import ThemeToggle from '../components/common/ThemeToggle';
import { Menu, X, ArrowRight, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const sectionIds = ['home', 'features', 'resources', 'faq', 'about'];

const PublicLayout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const isHomePage = location.pathname === '/';

  // Scroll-spy: scroll karne par jo section screen par ho, usi ka link
  // navbar mein highlight rahe. Pehle sirf click par active banta tha,
  // isliye scroll karne par bhi Home hi selected rehta tha.
  useEffect(() => {
    if (!isHomePage) return;
    const onScroll = () => {
      // Sticky header 80px ka hai, isliye 120px neeche se check karo.
      const pos = window.scrollY + 120;
      let current = 'home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= pos) current = id;
      }
      setActiveSection(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHomePage]);

  // Login/Register jaise page se #features par aane par us section tak scroll karo.
  useEffect(() => {
    if (!isHomePage) return;
    if (!location.hash) return;
    const id = location.hash.replace('#', '');
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, [isHomePage, location.hash]);

  const navLinks = [
    { name: 'Home', id: 'home' },
    { name: 'Features', id: 'features' },
    { name: 'Resources', id: 'resources' },
    { name: 'FAQ', id: 'faq' },
    { name: 'About', id: 'about' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#02191F] text-[#17313C] dark:text-white transition-colors duration-200 overflow-x-clip">
      {/* Navbar */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/80 dark:bg-[#02191F]/90 border-b border-slate-200/80 dark:border-white/10 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Brand Logo */}
          <Logo size="default" />

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={{ pathname: '/', hash: `#${link.id}` }}
                onClick={() => setActiveSection(link.id)}
                aria-current={activeSection === link.id ? 'true' : undefined}
                className={`text-sm font-medium transition-colors hover:text-[#00BFA5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5] rounded ${
                  activeSection === link.id
                    ? 'text-[#00BFA5] font-semibold'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <ThemeToggle />

            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#00BFA5] to-[#14D4B5] text-[#02191F] font-bold text-sm shadow-md hover:shadow-teal-500/20 hover:scale-[1.02] transition-all flex items-center gap-2"
              >
                Go to Dashboard <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-[#00BFA5] transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2.5 rounded-full bg-[#00BFA5] hover:bg-[#14D4B5] text-[#02191F] font-bold text-sm shadow-sm hover:scale-[1.02] transition-all"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-3">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5]"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-slate-200 dark:border-white/10 bg-white dark:bg-[#032B2C] px-4 pt-3 pb-6 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={{ pathname: '/', hash: `#${link.id}` }}
                onClick={() => {
                  setActiveSection(link.id);
                  setMobileMenuOpen(false);
                }}
                className={`block py-2 text-base font-medium hover:text-[#00BFA5] ${
                  activeSection === link.id
                    ? 'text-[#00BFA5] font-semibold'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex flex-col gap-2.5">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-[#00BFA5] text-[#02191F] font-bold"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-xl border border-slate-300 dark:border-white/10 font-semibold"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-xl bg-[#00BFA5] text-[#02191F] font-bold"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#02191F] py-12 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
            <div className="space-y-4">
              <Logo size="default" />
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                An Integrated Placement Preparation and Career Readiness Platform. Prepare Today for Your Dream Tech Job.
              </p>
              <div className="text-xs text-slate-400">
                Department of Computer Engineering & Applications<br />
                Final Year Major Project • Group 165 (2026–27)
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-sm mb-4 text-[#17313C] dark:text-white">Practice Modules</h4>
              <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                <li><Link to="/coding" className="hover:text-[#00BFA5]">250+ Coding Questions</Link></li>
                <li><Link to="/sql" className="hover:text-[#00BFA5]">50+ SQL Practice</Link></li>
                <li><Link to="/aptitude" className="hover:text-[#00BFA5]">Topic-wise Aptitude</Link></li>
                <li><Link to="/interview" className="hover:text-[#00BFA5]">150+ Interview Questions</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-sm mb-4 text-[#17313C] dark:text-white">Career Tools</h4>
              <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                <li><Link to="/resume" className="hover:text-[#00BFA5]">Resume Builder & Templates</Link></li>
                <li><Link to="/ats" className="hover:text-[#00BFA5]">ATS Resume Checker</Link></li>
                <li><Link to="/tracker" className="hover:text-[#00BFA5]">Job Application Tracker</Link></li>
                <li><Link to="/mock" className="hover:text-[#00BFA5]">Simulated Mock Interviews</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-sm mb-4 text-[#17313C] dark:text-white">Platform</h4>
              <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                <li><Link to="/#about" className="hover:text-[#00BFA5]">About PrepGo</Link></li>
                <li><Link to="/#features" className="hover:text-[#00BFA5]">Platform Features</Link></li>
                <li><Link to="/login" className="hover:text-[#00BFA5]">Student Login</Link></li>
                <li><Link to="/register" className="hover:text-[#00BFA5]">Create Account</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-4">
            <div>
              © 2026 PrepGo Platform. Group 165 B.Tech (CSE) Major Project. All rights reserved.
            </div>
            <div className="flex items-center gap-6">
              <span>Supervisor: Ms. Ruchi Talwar</span>
              <span>•</span>
              <span>Prepare • Practice • Get Placed</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
