import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRight,
  Bell,
  Building2,
  ChevronDown,
  Compass,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { apiRequest } from '../services/apiClient';
import { CustomCursor } from '../components/motion/MotionPrimitives';
import { OfflineIndicator, PWAInstallButton } from '../components/pwa/PwaControls';

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const { lang, toggleLang, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'discover' | 'organizations' | null>(null);

  const isDarkHeroPage =
    location.pathname === '/' ||
    location.pathname === '/discover' ||
    location.pathname === '/organizations' ||
    location.pathname === '/dashboard/ai-assistant' ||
    location.pathname === '/ai-assistant';

  const isAuthenticatedAppPage =
    Boolean(user) &&
    (location.pathname.startsWith('/dashboard') ||
      location.pathname.startsWith('/customer') ||
      location.pathname.startsWith('/admin') ||
      location.pathname === '/onboarding' ||
      location.pathname === '/settings');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [location.pathname, location.search]);

  const { data: notifData } = useQuery({
    queryKey: ['notifications-badge', user?.id],
    enabled: Boolean(user),
    queryFn: () => apiRequest<{ unreadCount: number }>('/api/messages/notifications'),
    refetchInterval: 30000,
  });

  const dashboardHref =
    user?.role === 'ADMIN'
      ? '/admin/dashboard'
      : user?.role === 'CUSTOMER' || user?.role === 'PROVIDER'
      ? '/customer/dashboard'
      : '/dashboard';

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navToneDark = isDarkHeroPage && !scrolled;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#211D27] relative">
      <CustomCursor />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] bg-[#24152F] text-white px-4 py-2 rounded-xl text-sm font-semibold"
      >
        Skip to content
      </a>

      {/* Floating Desktop & Mobile Header */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled ? 'py-2 px-3 sm:px-6' : 'py-3.5 px-3 sm:px-6'
        }`}
      >
        <div
          className={`max-w-7xl mx-auto rounded-2xl transition-all duration-300 ${
            scrolled
              ? 'bg-[#24152F]/92 backdrop-blur-xl border border-[#DCD2F3]/15 shadow-xl shadow-[#24152F]/15 px-4 sm:px-6 h-15'
              : navToneDark
              ? 'bg-[#24152F]/35 backdrop-blur-md border border-[#DCD2F3]/12 px-4 sm:px-6 h-16'
              : 'bg-[#FAF8F5]/88 backdrop-blur-xl border border-[#24152F]/10 shadow-sm px-4 sm:px-6 h-16'
          } flex items-center justify-between gap-4`}
        >
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF705E] to-[#FFCA70] text-[#24152F] flex items-center justify-center shadow-md shadow-[#FF705E]/20 transition-transform duration-300 group-hover:scale-105">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M5 12C5 8.134 8.134 5 12 5C15.866 5 19 8.134 19 12"
                  stroke="#24152F"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <circle cx="12" cy="12" r="2.75" fill="#24152F" />
                <path
                  d="M7 18.5L12 14.5L17 18.5"
                  stroke="#24152F"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span
              className={`font-display font-extrabold text-lg tracking-tight whitespace-nowrap ${
                scrolled || navToneDark ? 'text-[#FAF8F5]' : 'text-[#24152F]'
              }`}
            >
              {t.brand}
            </span>
          </Link>

          {/* Desktop Center Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {/* Discover Mega Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('discover')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button
                type="button"
                onClick={() => navigate('/discover')}
                className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  location.pathname === '/discover' || location.pathname.startsWith('/categories')
                    ? 'text-[#FF705E]'
                    : scrolled || navToneDark
                    ? 'text-[#FAF8F5]/90 hover:text-white hover:bg-white/8'
                    : 'text-[#211D27] hover:text-[#352044] hover:bg-[#24152F]/5'
                }`}
              >
                {t.nav.discover}
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>

              <AnimatePresence>
                {openMenu === 'discover' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-0 top-full pt-2 w-[440px] z-50"
                  >
                    <div className="rounded-2xl bg-[#24152F] border border-[#DCD2F3]/18 p-4 shadow-2xl grid grid-cols-2 gap-2.5 text-[#FAF8F5]">
                      <Link
                        to="/discover"
                        className="rounded-xl p-3 hover:bg-[#352044] transition-colors group"
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-[#FFCA70]">
                          <span className="inline-flex items-center gap-1.5">
                            <Compass className="w-4 h-4" /> Discovery Hub
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                        </div>
                        <p className="mt-1 text-[11px] text-[#DCD2F3]/80">
                          Explore talent, skills, and opportunities in one unified view.
                        </p>
                      </Link>
                      <Link
                        to="/categories"
                        className="rounded-xl p-3 hover:bg-[#352044] transition-colors group"
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-[#FF705E]">
                          <span className="inline-flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4" /> Skills Universe
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                        </div>
                        <p className="mt-1 text-[11px] text-[#DCD2F3]/80">
                          Browse 12 craft, trade, agriculture, and digital categories.
                        </p>
                      </Link>
                      <Link
                        to="/dashboard/ai-assistant"
                        className="rounded-xl p-3 hover:bg-[#352044] transition-colors group"
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-[#A9DCC9]">
                          <span className="inline-flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4" /> HunarConnect AI
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                        </div>
                        <p className="mt-1 text-[11px] text-[#DCD2F3]/80">
                          Bilingual profile drafting and opportunity matching workbench.
                        </p>
                      </Link>
                      <Link
                        to="/legal/safety"
                        className="rounded-xl p-3 hover:bg-[#352044] transition-colors group"
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-[#DCD2F3]">
                          <span className="inline-flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4" /> Trust & Safety
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                        </div>
                        <p className="mt-1 text-[11px] text-[#DCD2F3]/80">
                          Verification standards, privacy settings, and safe reporting.
                        </p>
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {[
              { to: '/talent', label: t.nav.findTalent },
              { to: '/opportunities', label: t.nav.opportunities },
              { to: '/training', label: t.nav.learningHub },
            ].map((item) => {
              const active = location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative px-3 py-2 rounded-xl text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#FF705E]'
                      : scrolled || navToneDark
                      ? 'text-[#FAF8F5]/90 hover:text-white hover:bg-white/8'
                      : 'text-[#211D27] hover:text-[#352044] hover:bg-[#24152F]/5'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-bar"
                      className="absolute bottom-1 left-3 right-3 h-0.5 rounded-full bg-[#FF705E]"
                    />
                  )}
                </Link>
              );
            })}

            {/* For Organizations Mega Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('organizations')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button
                type="button"
                onClick={() => navigate('/organizations')}
                className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  location.pathname === '/organizations'
                    ? 'text-[#FF705E]'
                    : scrolled || navToneDark
                    ? 'text-[#FAF8F5]/90 hover:text-white hover:bg-white/8'
                    : 'text-[#211D27] hover:text-[#352044] hover:bg-[#24152F]/5'
                }`}
              >
                {t.nav.organizations}
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>

              <AnimatePresence>
                {openMenu === 'organizations' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-0 top-full pt-2 w-[380px] z-50"
                  >
                    <div className="rounded-2xl bg-[#24152F] border border-[#DCD2F3]/18 p-4 shadow-2xl space-y-2 text-[#FAF8F5]">
                      <Link
                        to="/organizations"
                        className="block rounded-xl p-3 hover:bg-[#352044] transition-colors"
                      >
                        <div className="text-xs font-bold text-[#FFCA70] flex items-center gap-1.5">
                          <Building2 className="w-4 h-4" /> Partner With HunarConnect
                        </div>
                        <p className="mt-1 text-[11px] text-[#DCD2F3]/80">
                          Publish verified jobs, apprenticeships, grants, and vocational workshops.
                        </p>
                      </Link>
                      <Link
                        to="/register?role=PROVIDER"
                        className="block rounded-xl p-3 hover:bg-[#352044] transition-colors"
                      >
                        <div className="text-xs font-bold text-[#A9DCC9] flex items-center gap-1.5">
                          <UserCheck className="w-4 h-4" /> Register an Organization Account
                        </div>
                        <p className="mt-1 text-[11px] text-[#DCD2F3]/80">
                          Manage applicant pipelines and community initiatives directly.
                        </p>
                      </Link>
                      <Link
                        to="/contact"
                        className="block rounded-xl p-3 hover:bg-[#352044] transition-colors"
                      >
                        <div className="text-xs font-bold text-[#DCD2F3]">Contact Partnership Team</div>
                        <p className="mt-1 text-[11px] text-[#DCD2F3]/80">
                          Coordinate district-level onboarding or institutional cohorts.
                        </p>
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              to="/about"
              className={`px-3 py-2 rounded-xl text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                location.pathname === '/about'
                  ? 'text-[#FF705E]'
                  : scrolled || navToneDark
                  ? 'text-[#FAF8F5]/90 hover:text-white hover:bg-white/8'
                  : 'text-[#211D27] hover:text-[#352044] hover:bg-[#24152F]/5'
              }`}
            >
              {t.nav.about}
            </Link>
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                scrolled || navToneDark
                  ? 'border border-[#DCD2F3]/20 text-[#FAF8F5] hover:bg-white/10'
                  : 'border border-[#24152F]/15 text-[#24152F] hover:bg-[#24152F]/5'
              }`}
              aria-label="Switch language between English and Urdu"
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'en' ? 'اردو' : 'EN'}</span>
            </button>

            <PWAInstallButton darkSurface={scrolled || navToneDark} />

            {user ? (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/dashboard/messages"
                  className={`p-2 rounded-xl transition-colors ${
                    scrolled || navToneDark ? 'text-[#FAF8F5] hover:bg-white/10' : 'text-[#24152F] hover:bg-[#24152F]/5'
                  }`}
                  aria-label={t.nav.messages}
                  title={t.nav.messages}
                >
                  <MessageSquare className="w-4 h-4" />
                </Link>
                <Link
                  to="/dashboard/notifications"
                  className={`relative p-2 rounded-xl transition-colors ${
                    scrolled || navToneDark ? 'text-[#FAF8F5] hover:bg-white/10' : 'text-[#24152F] hover:bg-[#24152F]/5'
                  }`}
                  aria-label={t.nav.notifications}
                  title={t.nav.notifications}
                >
                  <Bell className="w-4 h-4" />
                  {(notifData?.unreadCount || 0) > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 rounded-full bg-[#FF705E] text-white text-[10px] font-mono-num flex items-center justify-center px-1">
                      {notifData?.unreadCount}
                    </span>
                  )}
                </Link>
                <Link
                  to="/settings"
                  className={`p-2 rounded-xl transition-colors ${
                    scrolled || navToneDark ? 'text-[#FAF8F5] hover:bg-white/10' : 'text-[#24152F] hover:bg-[#24152F]/5'
                  }`}
                  aria-label={t.nav.settings}
                  title={t.nav.settings}
                >
                  <Settings className="w-4 h-4" />
                </Link>
                <Link
                  to={dashboardHref}
                  data-cursor="cta"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF705E] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#ff5e4a] transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
                  {t.nav.dashboard}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`p-2 rounded-xl transition-colors ${
                    scrolled || navToneDark
                      ? 'text-[#DCD2F3]/80 hover:text-[#FF705E]'
                      : 'text-[#5A5363] hover:text-[#FF705E]'
                  }`}
                  aria-label={t.nav.logout}
                  title={t.nav.logout}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[38px] inline-flex items-center ${
                    scrolled || navToneDark
                      ? 'text-[#FAF8F5] hover:bg-white/10'
                      : 'text-[#24152F] hover:bg-[#24152F]/5'
                  }`}
                >
                  {t.nav.login}
                </Link>
                <Link
                  to="/register"
                  data-cursor="cta"
                  className="group inline-flex items-center gap-1.5 rounded-xl bg-[#FF705E] px-4 py-2 text-xs font-bold text-white hover:bg-[#ff5d49] shadow-md shadow-[#FF705E]/20 transition-all whitespace-nowrap shrink-0 min-h-[38px]"
                >
                  {t.nav.joinCta}
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Controls */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold min-h-[38px] ${
                scrolled || navToneDark
                  ? 'border border-[#DCD2F3]/20 text-[#FAF8F5]'
                  : 'border border-[#24152F]/15 text-[#24152F]'
              }`}
            >
              {lang === 'en' ? 'اردو' : 'EN'}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className={`p-2 rounded-xl min-h-[42px] min-w-[42px] flex items-center justify-center ${
                scrolled || navToneDark ? 'text-[#FAF8F5] bg-white/10' : 'text-[#24152F] bg-[#24152F]/5'
              }`}
              aria-label="Toggle navigation drawer"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Animated Slide-Over Drawer (Primary mobile nav on public website) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 lg:hidden bg-black/55 backdrop-blur-sm flex justify-end"
            onClick={() => setMobileOpen(false)}
          >
            <motion.nav
              aria-label="Mobile navigation drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm h-full bg-[#24152F] text-[#FAF8F5] border-l border-[#DCD2F3]/15 flex flex-col justify-between p-6 overflow-y-auto shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#DCD2F3]/12 pb-4">
                  <Link to="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
                    <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FF705E] to-[#FFCA70] text-[#24152F] flex items-center justify-center font-extrabold text-sm">
                      H
                    </span>
                    <span className="font-display font-extrabold text-lg text-[#FAF8F5]">{t.brand}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="p-2.5 rounded-xl bg-white/10 text-white min-h-[44px] min-w-[44px] flex items-center justify-center hover:bg-white/15"
                    aria-label="Close navigation menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="mt-6 space-y-5">
                  <div>
                    <div className="px-3 mb-2 text-[10px] font-mono-num uppercase tracking-[0.2em] text-[#FFCA70]">
                      Explore HunarConnect
                    </div>
                    <div className="space-y-1">
                      {[
                        { to: '/discover', label: t.nav.discover },
                        { to: '/categories', label: 'Skills Universe' },
                        { to: '/talent', label: t.nav.findTalent },
                        { to: '/opportunities', label: t.nav.opportunities },
                        { to: '/training', label: t.nav.learningHub },
                      ].map((link) => {
                        const active = location.pathname === link.to;
                        return (
                          <Link
                            key={link.to}
                            to={link.to}
                            className={`flex items-center justify-between rounded-xl px-4 py-3 text-base font-display font-semibold transition-colors min-h-[48px] ${
                              active ? 'bg-[#352044] text-[#FF705E]' : 'hover:bg-[#352044]/70 text-[#FAF8F5]'
                            }`}
                          >
                            <span>{link.label}</span>
                            <ArrowUpRight className="w-4 h-4 text-[#FF705E]" />
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="px-3 mb-2 text-[10px] font-mono-num uppercase tracking-[0.2em] text-[#A9DCC9]">
                      Organizations & Info
                    </div>
                    <div className="space-y-1">
                      {[
                        { to: '/organizations', label: t.nav.organizations },
                        { to: '/dashboard/ai-assistant', label: t.nav.aiAssistant },
                        { to: '/about', label: t.nav.about },
                        { to: '/contact', label: t.nav.contact },
                        { to: '/legal/safety', label: 'Trust & Safety' },
                      ].map((link) => {
                        const active = location.pathname === link.to;
                        return (
                          <Link
                            key={link.to}
                            to={link.to}
                            className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-display font-semibold transition-colors min-h-[44px] ${
                              active ? 'bg-[#352044] text-[#FFCA70]' : 'hover:bg-[#352044]/70 text-[#DCD2F3]'
                            }`}
                          >
                            <span>{link.label}</span>
                            <ArrowUpRight className="w-4 h-4 opacity-70" />
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-[#DCD2F3]/12 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <PWAInstallButton darkSurface />
                  <button
                    type="button"
                    onClick={toggleLang}
                    className="rounded-xl border border-[#DCD2F3]/25 px-4 py-2.5 text-xs font-semibold text-[#FAF8F5] min-h-[40px]"
                  >
                    {lang === 'en' ? 'Switch to اردو' : 'Switch to English'}
                  </button>
                </div>
                {user ? (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      to={dashboardHref}
                      className="rounded-xl bg-[#FF705E] py-3.5 text-center text-sm font-bold text-white min-h-[46px] flex items-center justify-center"
                    >
                      {t.nav.dashboard}
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="rounded-xl border border-[#DCD2F3]/25 py-3.5 text-center text-sm font-semibold text-[#FAF8F5] min-h-[46px]"
                    >
                      {t.nav.logout}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      to="/login"
                      className="rounded-xl border border-[#DCD2F3]/25 py-3.5 text-center text-sm font-semibold text-[#FAF8F5] min-h-[46px] flex items-center justify-center"
                    >
                      {t.nav.login}
                    </Link>
                    <Link
                      to="/register"
                      className="rounded-xl bg-[#FF705E] py-3.5 text-center text-sm font-bold text-white min-h-[46px] flex items-center justify-center"
                    >
                      {t.nav.joinCta}
                    </Link>
                  </div>
                )}
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main
        id="main-content"
        className={`flex-1 ${isAuthenticatedAppPage ? 'pb-20 lg:pb-0' : ''} ${isDarkHeroPage ? '' : 'pt-24'}`}
      >
        {children}
      </main>

      {/* Section M: Premium Editorial Footer */}
      <footer
        className={`bg-[#24152F] text-[#FAF8F5] border-t border-[#DCD2F3]/12 ${
          isAuthenticatedAppPage ? 'pb-20 lg:pb-0' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#DCD2F3]/12">
            <div className="md:col-span-4 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF705E] to-[#FFCA70] text-[#24152F] flex items-center justify-center font-extrabold">
                  H
                </span>
                <span className="font-display font-extrabold text-xl tracking-tight">{t.brand}</span>
              </div>
              <p className="text-sm text-[#DCD2F3]/80 leading-relaxed max-w-sm">
                Connecting skilled individuals, local communities, employers, and learning institutes across Pakistan with transparency and dignity.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={toggleLang}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCD2F3]/20 bg-[#352044]/60 px-3.5 py-2 text-xs font-semibold text-[#FAF8F5] hover:bg-[#352044] transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-[#FFCA70]" />
                  {lang === 'en' ? 'اردو ورژن (RTL)' : 'English Version'}
                </button>
              </div>
            </div>

            <div className="md:col-span-2 space-y-3 text-sm">
              <h3 className="font-display font-bold text-[#FFCA70] text-xs uppercase tracking-wider">Product</h3>
              <ul className="space-y-2.5 text-[#DCD2F3]/80">
                <li><Link to="/discover" className="hover:text-white transition-colors">Discover</Link></li>
                <li><Link to="/categories" className="hover:text-white transition-colors">Skills Universe</Link></li>
                <li><Link to="/talent" className="hover:text-white transition-colors">Find Talent</Link></li>
                <li><Link to="/opportunities" className="hover:text-white transition-colors">Opportunities</Link></li>
                <li><Link to="/training" className="hover:text-white transition-colors">Learning Hub</Link></li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3 text-sm">
              <h3 className="font-display font-bold text-[#A9DCC9] text-xs uppercase tracking-wider">For Talent</h3>
              <ul className="space-y-2.5 text-[#DCD2F3]/80">
                <li><Link to="/register?role=WORKER" className="hover:text-white transition-colors">Create Skill Profile</Link></li>
                <li><Link to="/onboarding" className="hover:text-white transition-colors">Profile Builder</Link></li>
                <li><Link to="/dashboard/ai-assistant" className="hover:text-white transition-colors">HunarConnect AI</Link></li>
                <li><Link to="/dashboard" className="hover:text-white transition-colors">Worker Workspace</Link></li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3 text-sm">
              <h3 className="font-display font-bold text-[#FF705E] text-xs uppercase tracking-wider">Organizations</h3>
              <ul className="space-y-2.5 text-[#DCD2F3]/80">
                <li><Link to="/organizations" className="hover:text-white transition-colors">For Organizations</Link></li>
                <li><Link to="/register?role=PROVIDER" className="hover:text-white transition-colors">Partner Signup</Link></li>
                <li><Link to="/customer/dashboard" className="hover:text-white transition-colors">Employer Console</Link></li>
                <li><Link to="/about" className="hover:text-white transition-colors">About HunarConnect</Link></li>
                <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3 text-sm">
              <h3 className="font-display font-bold text-[#DCD2F3] text-xs uppercase tracking-wider">Safety & Legal</h3>
              <ul className="space-y-2.5 text-[#DCD2F3]/80">
                <li><Link to="/legal/safety" className="hover:text-white transition-colors">Trust & Safety</Link></li>
                <li><Link to="/legal/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link to="/legal/terms" className="hover:text-white transition-colors">Terms of Use</Link></li>
                <li><Link to="/legal/community" className="hover:text-white transition-colors">Community Charter</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#DCD2F3]/65">
            <span>© {new Date().getFullYear()} HunarConnect Pakistan. Built for real skills and transparent opportunities.</span>
            <div className="flex items-center gap-4">
              <a href="https://hunarconnect.pk" onClick={(e) => { e.preventDefault(); navigate('/contact'); }} className="hover:text-white transition-colors">
                Community Network
              </a>
              <span>·</span>
              <Link to="/admin-setup" className="hover:text-white transition-colors">
                Admin Portal
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar — Exclusive to Authenticated Mobile App Workspace Pages */}
      {isAuthenticatedAppPage && (
        <nav
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#24152F]/95 backdrop-blur-lg border-t border-[#DCD2F3]/15 grid grid-cols-5 h-16"
          aria-label="Authenticated workspace mobile navigation"
        >
          {[
            { to: dashboardHref, label: 'Workspace', icon: LayoutDashboard },
            { to: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
            {
              to: '/dashboard/notifications',
              label: 'Alerts',
              icon: Bell,
              badge: notifData?.unreadCount || 0,
            },
            { to: '/dashboard/ai-assistant', label: 'AI Studio', icon: Sparkles },
            { to: '/settings', label: 'Settings', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative flex flex-col items-center justify-center gap-1 text-[10px] font-semibold ${
                  active ? 'text-[#FF705E]' : 'text-[#DCD2F3]/80'
                }`}
              >
                <span className="relative">
                  <Icon className="w-4 h-4" />
                  {(item.badge || 0) > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[14px] h-3.5 rounded-full bg-[#FF705E] text-white text-[9px] font-mono-num flex items-center justify-center px-1">
                      {item.badge}
                    </span>
                  )}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      )}

      <OfflineIndicator />
    </div>
  );
};
