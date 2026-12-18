import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { aboutStore } from '../../utils/adminStore';
import { useTheme } from '../../hooks/useTheme';
import { useSiteSettings } from '../../context/SiteSettingsContext';

const DEFAULT_WORK_PROGRAMS = [
  { id: 'business', label: 'Business & Systems', path: '/business', desc: 'Workflow, SPMB & ERP' },
  { id: 'graphic-design', label: 'Graphic Design & Brand', path: '/graphic-design', desc: 'Visual identity & menus' },
  { id: 'digital-marketing', label: 'Digital Marketing', path: '/digital-marketing', desc: 'Meta Ads & organic growth' },
  { id: 'ui-ux', label: 'UI/UX & Web Apps', path: '/ui-ux', desc: 'PWA & enterprise interfaces' },
  { id: 'streetwear', label: 'Streetwear Collection', path: '/streetwear', desc: 'Apparel & lookbooks' },
];

const KNOWN_ROUTES = new Set(['business', 'graphic-design', 'digital-marketing', 'ui-ux', 'streetwear']);

const Navbar = () => {
  const [startOpen, setStartOpen] = useState(false);
  const [contactTarget, setContactTarget] = useState('section');
  const [clock, setClock] = useState('');
  const { theme, toggleTheme } = useTheme();
  const { settings } = useSiteSettings();
  const branding = settings?.branding || {};
  const panelIcons = settings?.panelIcons || {};
  const workPrograms = Array.isArray(settings?.portfolioCategories) && settings.portfolioCategories.length > 0
    ? settings.portfolioCategories
        .filter((c) => c.enabled !== false)
        .map((c) => ({
          label: c.label,
          path: KNOWN_ROUTES.has(c.id) ? `/${c.id}` : `/category/${c.id}`,
          desc: c.description || 'Case studies & projects',
        }))
    : DEFAULT_WORK_PROGRAMS;
  const location = useLocation();
  const menuRef = useRef(null);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setStartOpen(false);
    };
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setStartOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);

    aboutStore
      .get()
      .then((data) => {
        if (data?.contact_menu_target) setContactTarget(data.contact_menu_target);
      })
      .catch(() => {});

    return () => {
      clearInterval(timer);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const closeStart = () => setStartOpen(false);
  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Top Translucent Aero Quick Bar */}
      <header className="fixed top-0 left-0 right-0 z-40 xp-taskbar border-t-0 border-b border-white/30">
        <nav
          aria-label="Primary Desktop Navigation"
          className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              onClick={closeStart}
              className="flex items-center gap-2 text-white font-display font-bold text-sm sm:text-base tracking-tight drop-shadow-sm shrink-0"
            >
              <img
                src={branding.avatarUrl || '/icons/xp/User Accounts.png'}
                alt={branding.ownerName || 'Owner'}
                className="w-7 h-7 rounded-md object-cover border border-white/80"
              />
              <span>{branding.siteName || 'MyPortfolio_OS'}</span>
            </Link>

            <div className="hidden md:flex items-center gap-1.5">
              <Link
                to="/"
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                  isActive('/')
                    ? 'bg-white/25 text-white border border-white/50 shadow-inner'
                    : 'text-white/90 hover:bg-white/15'
                }`}
              >
                Desktop
              </Link>
              <Link
                to="/business"
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                  isActive('/business')
                    ? 'bg-white/25 text-white border border-white/50 shadow-inner'
                    : 'text-white/90 hover:bg-white/15'
                }`}
              >
                Portfolio
              </Link>
              <Link
                to="/about"
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                  isActive('/about')
                    ? 'bg-white/25 text-white border border-white/50 shadow-inner'
                    : 'text-white/90 hover:bg-white/15'
                }`}
              >
                About &amp; CV
              </Link>
              <Link
                to="/blog"
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                  location.pathname.startsWith('/blog')
                    ? 'bg-white/25 text-white border border-white/50 shadow-inner'
                    : 'text-white/90 hover:bg-white/15'
                }`}
              >
                Blog
              </Link>
              {contactTarget === 'page' ? (
                <Link
                  to="/contact"
                  className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                    isActive('/contact')
                      ? 'bg-white/25 text-white border border-white/50 shadow-inner'
                      : 'text-white/90 hover:bg-white/15'
                  }`}
                >
                  Contact
                </Link>
              ) : (
                <a
                  href="/#contact"
                  className="px-3 py-1.5 rounded text-xs font-semibold text-white/90 hover:bg-white/15 transition-colors"
                >
                  Contact
                </a>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to Night Vista Aero mode' : 'Switch to Day Bliss Aero mode'}
              className="min-h-[36px] px-3 rounded border border-white/50 bg-white/15 hover:bg-white/25 text-white text-xs font-mono transition-colors"
            >
              {theme === 'light' ? 'Night Aero' : 'Bliss Day'}
            </button>
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded bg-[#0C45A8]/70 border border-white/25 text-white font-mono text-xs">
              {clock || '12:00'} WIB
            </span>
          </div>
        </nav>
      </header>

      {/* Authentic Windows XP Bottom Taskbar & Start Menu */}
      <div ref={menuRef} className="fixed bottom-0 left-0 right-0 z-50">
        {startOpen && (
          <div
            role="menu"
            aria-label="Portfolio OS Start Menu"
            className="mb-1 ml-1 sm:ml-2 w-[calc(100vw-8px)] max-w-md xp-window overflow-hidden"
          >
            {/* Start Menu Header with Owner Avatar */}
            <div className="xp-titlebar px-4 py-3 flex items-center gap-3">
              <img
                src={branding.avatarUrl || '/icons/xp/User Accounts.png'}
                alt={branding.ownerName || 'Your Name'}
                className="w-11 h-11 rounded-md object-cover border-2 border-white shadow"
              />
              <div className="min-w-0">
                <div className="font-display font-bold text-sm text-white truncate">
                  {branding.ownerName || "Your Name"}
                </div>
                <div className="text-[11px] text-white/85 truncate">
                  {branding.ownerRole || 'Business Growth & Systems Studio'}
                </div>
              </div>
            </div>

            {/* 2-Column XP Start Menu Body */}
            <div className="grid grid-cols-1 sm:grid-cols-12 bg-surface text-ink">
              {/* Left: Portfolio Programs */}
              <div className="sm:col-span-7 p-2.5 space-y-1 border-b sm:border-b-0 sm:border-r border-line">
                <div className="px-2 py-1 font-mono text-[10px] uppercase text-muted">
                  Portfolio Programs
                </div>
                {workPrograms.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={closeStart}
                    role="menuitem"
                    className="flex flex-col px-2.5 py-2 rounded hover:bg-accent hover:text-accent-ink transition-colors"
                  >
                    <span className="text-xs font-bold leading-tight">{item.label}</span>
                    <span className="text-[11px] opacity-75">{item.desc}</span>
                  </Link>
                ))}
              </div>

              {/* Right: System Places */}
              <div className="sm:col-span-5 p-2.5 bg-elevated space-y-1">
                <div className="px-2 py-1 font-mono text-[10px] uppercase text-muted">
                  System Places
                </div>
                <Link
                  to="/"
                  onClick={closeStart}
                  role="menuitem"
                  className="block px-2.5 py-2 rounded text-xs font-semibold hover:bg-accent hover:text-accent-ink"
                >
                  My Desktop (Home)
                </Link>
                <Link
                  to="/about"
                  onClick={closeStart}
                  role="menuitem"
                  className="block px-2.5 py-2 rounded text-xs font-semibold hover:bg-accent hover:text-accent-ink"
                >
                  About Me &amp; CV
                </Link>
                <Link
                  to="/blog"
                  onClick={closeStart}
                  role="menuitem"
                  className="block px-2.5 py-2 rounded text-xs font-semibold hover:bg-accent hover:text-accent-ink"
                >
                  Blog Reader
                </Link>
                <a
                  href="/#contact"
                  onClick={closeStart}
                  role="menuitem"
                  className="block px-2.5 py-2 rounded text-xs font-semibold hover:bg-accent hover:text-accent-ink"
                >
                  Contact Messenger
                </a>
                <Link
                  to="/admin"
                  onClick={closeStart}
                  role="menuitem"
                  className="flex items-center gap-2 px-2.5 py-2 rounded text-xs font-mono text-ink hover:bg-accent hover:text-accent-ink"
                >
                  <img
                    src={panelIcons.startMenu || '/icons/xp/Control Panel.png'}
                    alt=""
                    className="w-4 h-4 object-contain shrink-0"
                  />
                  <span>Control Panel (CMS)</span>
                </Link>
              </div>
            </div>

            <div className="xp-titlebar px-3 py-2 flex items-center justify-between text-xs text-white">
              <button
                type="button"
                onClick={() => {
                  toggleTheme();
                  closeStart();
                }}
                className="px-2.5 py-1 rounded bg-white/15 hover:bg-white/25 border border-white/30 text-xs font-medium"
              >
                Switch to {theme === 'light' ? 'Night Aero' : 'Bliss Day'}
              </button>
              <button
                type="button"
                onClick={closeStart}
                className="px-2.5 py-1 rounded bg-xp-red/90 hover:bg-xp-red border border-white/40 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        )}

        <div className="xp-taskbar h-11 flex items-center justify-between pr-3">
          <div className="flex items-center h-full gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setStartOpen((prev) => !prev)}
              aria-expanded={startOpen}
              aria-haspopup="menu"
              className="xp-start-btn h-full px-4 sm:px-5 flex items-center gap-2 text-white font-display font-extrabold italic text-sm tracking-wide shrink-0"
            >
              <span
                className="grid grid-cols-2 gap-0.5 w-3.5 h-3.5 shrink-0"
                aria-hidden="true"
              >
                <span className="bg-[#F25022] rounded-[1px]" />
                <span className="bg-[#7FBA00] rounded-[1px]" />
                <span className="bg-[#00A4EF] rounded-[1px]" />
                <span className="bg-[#FFB900] rounded-[1px]" />
              </span>
              <span>start</span>
            </button>

            <Link
              to="/"
              className={`h-8 px-3 rounded text-xs font-semibold inline-flex items-center whitespace-nowrap transition-colors ${
                isActive('/')
                  ? 'bg-[#1245A8] text-white border border-white/40 shadow-inner'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              MyPortfolio_OS.exe
            </Link>
            <a
              href="/#projects"
              className="h-8 px-3 rounded text-xs font-semibold inline-flex items-center whitespace-nowrap bg-white/15 text-white hover:bg-white/25 transition-colors"
            >
              Portfolio Explorer
            </a>
            <Link
              to="/blog"
              className={`h-8 px-3 rounded text-xs font-semibold inline-flex items-center whitespace-nowrap transition-colors ${
                location.pathname.startsWith('/blog')
                  ? 'bg-[#1245A8] text-white border border-white/40 shadow-inner'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              Blog Reader
            </Link>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-white font-mono text-xs pl-3 border-l border-white/25">
            <span>{clock || '12:00'}</span>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
