import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  FileUp,
  Menu,
  Scale,
  X,
} from 'lucide-react';
import { vakeelApi } from '../../services/api';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/contracts', label: 'Contracts' },
  { to: '/analyses', label: 'Analyses' },
  { to: '/solutions', label: 'Solutions' },
  { to: '/api-status', label: 'API Console' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [apiOnline, setApiOnline] = useState(null); // null = checking, true/false
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    const ping = async () => {
      try {
        await vakeelApi.getRoot();
        if (active) setApiOnline(true);
      } catch {
        if (active) setApiOnline(false);
      }
    };
    ping();
    const id = setInterval(ping, 30000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  const darkHeader = isHome && !scrolled && !mobileOpen;

  return (
    <header
      className={`no-print sticky top-0 z-40 w-full transition-all duration-300 ${
        darkHeader
          ? 'border-b border-white/10 bg-navy-950/85 backdrop-blur-xl'
          : 'border-b border-parchment-300/90 bg-white/95 shadow-sm backdrop-blur-xl'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="group flex items-center gap-3">
          <div
            className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${
              darkHeader
                ? 'bg-gold-gradient text-navy-950 shadow-brass'
                : 'bg-navy-900 text-brass-300 shadow-executive'
            }`}
          >
            <Scale className="h-5 w-5" />
          </div>
          <div className="leading-none">
            <span
              className={`font-serif text-2xl font-bold tracking-tight ${
                darkHeader ? 'text-white' : 'text-navy-950'
              }`}
            >
              Vakeel<span className="text-brass-500">AI</span>
            </span>
            <p
              className={`mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] ${
                darkHeader ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              Contract Intelligence
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`relative rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? darkHeader
                      ? 'text-brass-300'
                      : 'text-navy-950'
                    : darkHeader
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-600 hover:text-navy-950'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={`absolute inset-x-2.5 bottom-0.5 h-0.5 rounded-full ${
                      darkHeader ? 'bg-brass-400' : 'bg-brass-500'
                    }`}
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/api-status"
            title="Live Backend Status"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
              darkHeader
                ? 'border-white/10 bg-white/5 text-slate-200 hover:border-brass-300/40'
                : 'border-parchment-300 bg-parchment-50 text-slate-700 hover:border-brass-300'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                apiOnline === true
                  ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]'
                  : apiOnline === false
                    ? 'bg-rose-500'
                    : 'animate-pulse bg-amber-400'
              }`}
            />
            {apiOnline === true ? 'API Live' : apiOnline === false ? 'API Offline' : 'Connecting'}
          </Link>
          <Link
            to="/upload"
            className={darkHeader ? 'btn-brass !py-2.5 !px-4' : 'btn-primary !py-2.5 !px-4'}
          >
            <FileUp className="h-4 w-4" />
            Upload Contract
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border lg:hidden ${
            darkHeader
              ? 'border-white/15 text-white hover:bg-white/10'
              : 'border-parchment-300 text-navy-900 hover:bg-parchment-100'
          }`}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-parchment-300 bg-white lg:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to);
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-navy-900 text-white'
                        : 'text-slate-700 hover:bg-parchment-100'
                    }`}
                  >
                    {item.label}
                  </NavLink>
                );
              })}
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-parchment-200 pt-3">
                <Link
                  to="/api-status"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600"
                >
                  <Activity className="h-4 w-4 text-brass-600" />
                  {apiOnline === true
                    ? 'Backend Connected'
                    : apiOnline === false
                      ? 'Backend Offline'
                      : 'Checking API...'}
                </Link>
                <Link to="/upload" className="btn-brass !px-4 !py-2">
                  <FileUp className="h-4 w-4" />
                  Upload
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
