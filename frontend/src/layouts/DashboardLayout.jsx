import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/common/Logo';
import ThemeToggle from '../components/common/ThemeToggle';
import api from '../services/api';
import {
  Home,
  Code,
  Database,
  Brain,
  Briefcase,
  Video,
  Building2,
  FileText,
  BarChart3,
  ExternalLink,
  BookOpen,
  Trophy,
  Settings,
  HelpCircle,
  Search,
  Bell,
  User as UserIcon,
  LogOut,
  ChevronDown,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Desktop collapse (icons-only). Remembered across reloads.
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem('prepgo_sidebar_collapsed') === '1'
  );

  // The one button in the sidebar header (next to the logo).
  // Mobile: sidebar is an overlay, so it closes it (Menu in the top bar re-opens).
  // Desktop: it collapses the sidebar to icons-only, and the same button
  // (still visible in the collapsed header) expands it back.
  const handleSidebarToggle = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
      return;
    }
    setSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('prepgo_sidebar_collapsed', next ? '1' : '0');
      return next;
    });
  };
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Global Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const searchRef = useRef(null);
  const notificationsRef = useRef(null);
  const profileRef = useRef(null);

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await api.get('/notifications');
        if (res.data.success) {
          setNotifications(res.data.notifications || []);
          setUnreadCount(res.data.unreadCount || 0);
        }
      } catch (err) {
        // Silently handle
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  // Close the search / notifications / profile dropdowns on outside click or Escape
  useEffect(() => {
    const onPointerDown = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchResults(null);
      if (notificationsRef.current && !notificationsRef.current.contains(e.target)) setNotificationsOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileDropdownOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSearchResults(null);
        setNotificationsOpen(false);
        setProfileDropdownOpen(false);
        setSidebarOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  // Handle global search
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSearchResults(null);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await api.get(`/search?q=${encodeURIComponent(searchQuery)}`);
        if (res.data.success) {
          setSearchResults(res.data.results);
          setSearchError('');
        }
      } catch (e) {
        setSearchError('Search failed. Check that the backend is running and try again.');
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: Home },
    { name: 'Coding Practice', path: '/coding', icon: Code },
    { name: 'SQL Practice', path: '/sql', icon: Database },
    { name: 'Aptitude', path: '/aptitude', icon: Brain },
    { name: 'Interview Prep', path: '/interview', icon: Briefcase },
    { name: 'Mock Interviews', path: '/mock', icon: Video },
    { name: 'Company Prep', path: '/company', icon: Building2 },
    { name: 'Resume Builder', path: '/resume', icon: FileText },
    { name: 'ATS Checker', path: '/ats', icon: BarChart3 },
    { name: 'Application Tracker', path: '/tracker', icon: ExternalLink },
    { name: 'Notes & Documents', path: '/notes', icon: BookOpen },
    { name: 'Progress & Streaks', path: '/progress', icon: Trophy },
  ];

  const bottomNavItems = [
    { name: 'Settings', path: '/settings', icon: Settings },
    { name: 'Help & Support', path: '/help', icon: HelpCircle },
  ];

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/mark-all-read');
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (e) {}
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#02191F] text-[#17313C] dark:text-white flex transition-colors duration-200 overflow-x-clip">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        aria-label="Main navigation"
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen ${sidebarCollapsed ? 'w-20' : 'w-64'} max-w-[85vw] bg-white dark:bg-[#032B2C] border-r border-slate-200 dark:border-white/10 flex flex-col justify-between transition-all duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Sidebar Top: Logo + collapse/close button */}
          <div className={`flex items-center border-b border-slate-200 dark:border-white/10 ${sidebarCollapsed ? 'justify-center p-3' : 'justify-between p-5'}`}>
            {!sidebarCollapsed && <Logo size="default" />}
            <button
              type="button"
              onClick={handleSidebarToggle}
              title={sidebarCollapsed ? 'Open sidebar' : 'Close sidebar'}
              aria-label={sidebarCollapsed ? 'Open sidebar' : 'Close sidebar'}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-[#00BFA5] transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5]"
            >
              {sidebarCollapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
            </button>
          </div>

          {/* Nav List */}
          <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);

              return (
                <Link
                  key={item.name}
                  to={item.path}
                  title={item.name}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    sidebarCollapsed ? 'justify-center px-2' : ''
                  } ${
                    isActive
                      ? 'bg-[#00BFA5]/15 text-[#00BFA5] dark:text-[#14D4B5] font-bold shadow-sm ring-1 ring-[#00BFA5]/30'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-[#00BFA5]'
                  }`}
                >
                  <Icon size={18} className={`${isActive ? 'text-[#00BFA5]' : 'text-slate-400'} shrink-0`} />
                  {!sidebarCollapsed && <span>{item.name}</span>}
                </Link>
              );
            })}

            <div className="pt-4 mt-4 border-t border-slate-200 dark:border-white/10 space-y-1">
              {bottomNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    title={item.name}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                      sidebarCollapsed ? 'justify-center px-2' : ''
                    } ${
                      isActive
                        ? 'text-[#00BFA5] font-bold bg-[#00BFA5]/10'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                    }`}
                  >
                    <Icon size={16} className="shrink-0" />
                    {!sidebarCollapsed && <span>{item.name}</span>}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* User mini badge at bottom of sidebar */}
          <div className="p-3 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#02191F]/50">
            <Link
              to="/profile"
              title={user?.name || 'Student'}
              className={`flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-200/50 dark:hover:bg-white/5 transition-all ${sidebarCollapsed ? 'justify-center' : ''}`}
            >
              <div className="w-8 h-8 rounded-full bg-[#00BFA5] text-[#02191F] font-bold flex items-center justify-center text-xs shrink-0">
                {user?.name ? user.name.charAt(0) : 'K'}
              </div>
              {!sidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-white truncate">
                  {user?.name || 'Student'}
                </p>
                <p className="text-[10px] text-slate-400 truncate">
                  {user?.college || 'B.Tech CSE'}
                </p>
              </div>
              )}
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-[#02191F]/80 backdrop-blur-md border-b border-slate-200 dark:border-white/10 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu Button & Global Search */}
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              type="button"
              aria-label="Open sidebar"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5]"
            >
              <Menu size={20} />
            </button>

            {/* Global Search Box */}
            <div className="relative w-full min-w-0" ref={searchRef}>
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <Search size={16} />
              </div>
              <input
                type="search"
                aria-label="Search PrepGo"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search anything in PrepGo (coding, SQL, interview, companies)..."
                className="w-full pl-10 pr-4 py-2 rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#032B2C]/50 text-xs sm:text-sm text-[#17313C] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00BFA5]/50 transition-all"
              />

              {/* Search Results Dropdown */}
              {searchResults && (
                <div className="absolute top-full left-0 right-0 mt-2 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-2xl p-4 max-h-96 overflow-y-auto z-50 text-xs">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-white/10 text-slate-400">
                    <span className="min-w-0 truncate">Search Results for "{searchQuery}"</span>
                    <button type="button" aria-label="Close search results" onClick={() => setSearchResults(null)} className="hover:text-slate-900 dark:hover:text-white shrink-0 px-1">✕</button>
                  </div>
                  {isSearching && (
                    <p className="py-4 text-center text-slate-400">Searching…</p>
                  )}
                  {searchError && (
                    <p role="alert" className="py-3 text-center text-rose-500">{searchError}</p>
                  )}

                  {/* Coding Questions */}
                  {searchResults.coding?.length > 0 && (
                    <div className="pt-3">
                      <div className="font-bold text-[#00BFA5] mb-1.5 flex items-center gap-1.5">
                        <Code size={14} /> Coding Questions
                      </div>
                      <div className="space-y-1">
                        {searchResults.coding.map((c) => (
                          <Link
                            key={c._id}
                            to={`/coding/${c._id}`}
                            onClick={() => setSearchResults(null)}
                            className="block p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 font-medium"
                          >
                            {c.title} • <span className="text-slate-400">{c.topic}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SQL Questions */}
                  {searchResults.sql?.length > 0 && (
                    <div className="pt-3">
                      <div className="font-bold text-[#FF9E19] mb-1.5 flex items-center gap-1.5">
                        <Database size={14} /> SQL Questions
                      </div>
                      <div className="space-y-1">
                        {searchResults.sql.map((s) => (
                          <Link
                            key={s._id}
                            to={`/sql/${s._id}`}
                            onClick={() => setSearchResults(null)}
                            className="block p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 font-medium"
                          >
                            {s.title} • <span className="text-slate-400">{s.category}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Interview QA */}
                  {searchResults.interview?.length > 0 && (
                    <div className="pt-3">
                      <div className="font-bold text-[#FF287A] mb-1.5 flex items-center gap-1.5">
                        <Briefcase size={14} /> Interview Questions
                      </div>
                      <div className="space-y-1">
                        {searchResults.interview.map((i) => (
                          <Link
                            key={i._id}
                            to={`/interview/${i._id}`}
                            onClick={() => setSearchResults(null)}
                            className="block p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 font-medium"
                          >
                            {i.question} • <span className="text-slate-400">{i.category}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Companies */}
                  {searchResults.companies?.length > 0 && (
                    <div className="pt-3">
                      <div className="font-bold text-cyan-400 mb-1.5 flex items-center gap-1.5">
                        <Building2 size={14} /> Companies
                      </div>
                      <div className="space-y-1">
                        {searchResults.companies.map((cmp) => (
                          <Link
                            key={cmp._id}
                            to={`/company/${cmp._id}`}
                            onClick={() => setSearchResults(null)}
                            className="block p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 font-medium"
                          >
                            {cmp.name} • <span className="text-slate-400">{cmp.industry}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {!isSearching && !searchError && searchResults.coding?.length === 0 && searchResults.sql?.length === 0 && searchResults.interview?.length === 0 && searchResults.companies?.length === 0 && (
                    <div className="py-6 text-center text-slate-400">
                      No matching records found for "{searchQuery}".
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Action Icons: Theme Toggle, Notifications, User Badge */}
          <div className="flex items-center gap-3">
            <ThemeToggle />

            {/* Notifications Dropdown */}
            <div className="relative" ref={notificationsRef}>
              <button
                type="button"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                aria-expanded={notificationsOpen}
                aria-haspopup="true"
                className="relative p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5]"
                aria-label="View notifications"
              >
                <Bell size={19} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#FF287A] text-white text-[10px] font-extrabold flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] max-w-sm sm:w-96 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-2xl p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
                    <span className="font-bold text-sm">Notifications ({unreadCount} unread)</span>
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[11px] font-semibold text-[#00BFA5] hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>

                  <div className="max-h-72 overflow-y-auto space-y-2">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-4">No notifications yet</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n._id}
                          className={`p-2.5 rounded-xl border text-xs transition-colors ${
                            !n.is_read
                              ? 'bg-[#00BFA5]/10 border-[#00BFA5]/20'
                              : 'bg-slate-50 dark:bg-[#02191F]/40 border-slate-200/50 dark:border-white/5 text-slate-400'
                          }`}
                        >
                          <div className="font-bold text-slate-800 dark:text-white flex items-center justify-between mb-0.5">
                            <span>{n.title}</span>
                            <span className="text-[10px] text-slate-400 font-normal">
                              {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-tight">
                            {n.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Pill Menu */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                aria-expanded={profileDropdownOpen}
                aria-haspopup="true"
                aria-label="Account menu"
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-full border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 transition-all text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5]"
              >
                <div className="w-7 h-7 rounded-full bg-[#00BFA5] text-[#02191F] font-bold flex items-center justify-center text-xs shadow-sm">
                  {user?.name ? user.name.charAt(0) : 'K'}
                </div>
                <span className="hidden sm:inline-block max-w-[120px] truncate">
                  {user?.name || 'Kaushal Kumar'}
                </span>
                <ChevronDown size={14} className="text-slate-400" />
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-2xl p-2 z-50 space-y-1 text-xs">
                  <div className="px-3 py-2 border-b border-slate-200 dark:border-white/10">
                    <p className="font-bold truncate">{user?.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5"
                  >
                    <UserIcon size={14} /> Profile Overview
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5"
                  >
                    <Settings size={14} /> Settings
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      logout();
                      navigate('/login');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-red-500 hover:bg-red-500/10 font-semibold"
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Route Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full min-w-0 mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
