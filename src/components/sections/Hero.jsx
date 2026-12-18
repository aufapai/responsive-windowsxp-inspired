import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { createTimeline, stagger } from 'animejs';
import { useAnimeScope } from '../../hooks/useAnimeScope';
import { aboutStore } from '../../utils/adminStore';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import XpWindow from '../xp/XpWindow';

const Hero = () => {
  const { settings } = useSiteSettings();
  const branding = settings?.branding || {};
  const heroWidgets = settings?.heroWidgets || {};
  const shortcuts = Array.isArray(heroWidgets.welcomeShortcuts) && heroWidgets.welcomeShortcuts.length > 0
    ? heroWidgets.welcomeShortcuts
    : [
        { badge: 'FOLDER', label: 'Case Studies', href: '#projects' },
        { badge: 'PROFILE', label: 'About Me', href: '#about' },
        { badge: 'READER', label: 'Blog Notes', href: '#writing' },
        { badge: 'MESSAGE', label: 'Contact Me', href: '#contact' },
      ];
  const systemDialog = heroWidgets.systemDialog || {};
  const nowPlaying = heroWidgets.nowPlaying || {};
  const portraitFrames = heroWidgets.portraitFrames || {};

  const [profile, setProfile] = useState({
    name: branding.ownerName || 'Your Name',
    headline: branding.tagline || 'Business Development, Operations Systems & Visual Brand Strategist',
    availability_status: 'Open for B2B Business Development, Operations Systems & Brand Consulting',
  });

  useEffect(() => {
    aboutStore
      .get()
      .then((data) => {
        if (data?.name) {
          setProfile({
            name: data.name,
            headline: data.headline || data.title || profile.headline,
            availability_status:
              data.availability_status || 'Open for B2B Business Development, Operations Systems & Brand Consulting',
          });
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const heroRef = useAnimeScope(() => {
    const tl = createTimeline({
      defaults: { ease: 'outExpo', duration: 650 },
    });

    tl.add('.xp-pop', {
      opacity: [0, 1],
      y: [22, 0],
      scale: [0.97, 1],
      delay: stagger(75),
    });
  }, []);

  return (
    <section ref={heroRef} className="pt-20 pb-10 sm:pt-24 sm:pb-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Main Welcome Window */}
          <div className="lg:col-span-7 space-y-5">
            <XpWindow
              title={`Welcome to ${branding.siteName || 'MyPortfolio_OS'}.exe`}
              subtitle="C:\Users\Desktop"
              windowKey="hero"
              helpText="Main portfolio desktop window. Every text label, shortcut, and icon is editable from the Control Panel CMS (/admin)."
              menuItems={['File', 'Portfolio', 'Blog', 'About', 'Help']}
              statusLeft={profile.availability_status}
              statusRight={`Ready | ${branding.locationLabel || 'Your City'}`}
              className="xp-pop"
              bodyClassName="p-6 sm:p-8 space-y-5"
            >
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 font-mono text-xs text-accent font-semibold">
                  <span>SYSTEM PROFILE // {branding.ownerRole || 'B2B BUSINESS DEV, SYSTEMS & BRAND'}</span>
                </div>

                <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-ink leading-tight tracking-tight">
                  {branding.heroTitle || `Hi, I'm ${profile.name}`}
                </h1>

                <p className="text-base sm:text-lg font-semibold text-accent">
                  {branding.tagline || profile.headline}
                </p>

                <p className="text-sm sm:text-base text-muted leading-relaxed">
                  {branding.heroDescription ||
                    'I help SMEs and growing companies turn messy commercial and operational processes into structured systems, scalable digital marketing funnels, and distinctive brand identities.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#projects"
                  className="aero-btn min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 text-sm font-bold"
                >
                  Open Portfolio Explorer
                </a>
                <Link
                  to="/about"
                  className="aero-btn-secondary min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold"
                >
                  Read About &amp; CV
                </Link>
                <Link
                  to="/blog"
                  className="aero-btn-secondary min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold"
                >
                  Blog &amp; Case Studies
                </Link>
              </div>

              {/* Desktop Shortcuts Strip (Editable via Control Panel) */}
              <div className="pt-4 border-t border-line grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                {shortcuts.map((sc, idx) => (
                  <a
                    key={idx}
                    href={sc.href || '#projects'}
                    className="p-2.5 rounded border border-line bg-elevated hover:border-accent transition-colors"
                  >
                    <div className="font-mono text-[10px] text-accent">{sc.badge || 'ITEM'}</div>
                    <div className="font-bold text-ink mt-0.5">{sc.label}</div>
                  </a>
                ))}
              </div>
            </XpWindow>

            {/* Classic XP System Dialog (Editable via Control Panel) */}
            {systemDialog.enabled !== false && (
              <XpWindow
                title={systemDialog.title || 'System message'}
                windowKey="systemDialog"
                menuItems={[]}
                collapsible={false}
                className="xp-pop max-w-lg"
                bodyClassName="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="font-pixel text-base text-ink leading-snug">
                    {systemDialog.headline || 'Dear Visitor, ready to build better systems & brand?'}
                  </p>
                  <p className="text-xs text-muted">
                    {systemDialog.subtext || 'Every portfolio project and blog article here is synced live with Neon Postgres CMS.'}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={systemDialog.primaryBtnHref || '#contact'}
                    className="aero-btn min-h-[38px] px-4 py-1.5 text-xs font-bold inline-flex items-center"
                  >
                    {systemDialog.primaryBtnLabel || 'OK'}
                  </a>
                  <Link
                    to={systemDialog.secondaryBtnHref || '/about'}
                    className="aero-btn-secondary min-h-[38px] px-3.5 py-1.5 text-xs font-semibold inline-flex items-center"
                  >
                    {systemDialog.secondaryBtnLabel || 'Profile'}
                  </Link>
                </div>
              </XpWindow>
            )}
          </div>

          {/* Right Overlapping XP Picture Viewer Collage */}
          <div className="lg:col-span-5 space-y-4">
            <XpWindow
              title={portraitFrames.primaryTitle || 'Picture Viewer - portrait_cutout.png'}
              windowKey="pictureViewer"
              helpText="Uncropped transparent portrait. Swap this image anytime in Control Panel -> Appearance and Themes."
              menuItems={['File', 'Edit', 'View', 'Image']}
              statusLeft={portraitFrames.primaryStatusLeft || '100% Uncropped | Transparent Cutout'}
              statusRight={portraitFrames.primaryStatusRight || 'IMG_01'}
              className="xp-pop"
              bodyClassName="p-3 pb-0 bg-gradient-to-b from-[#6CC4FF] via-[#BCE6FF] to-[#E9F7FF] dark:from-[#12335E] dark:via-[#164275] dark:to-[#0E2440]"
            >
              <div className="w-full flex items-end justify-center">
                <img
                  src={branding.cutoutPortraitUrl || '/icons/xp/My Computer.png'}
                  alt={branding.ownerName || 'Your Name'}
                  className="w-full max-h-[360px] object-contain object-bottom drop-shadow-xl"
                />
              </div>
            </XpWindow>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
              <XpWindow
                title={portraitFrames.secondaryTitle || 'Portrait_02.jpg'}
                windowKey="pictureViewer"
                menuItems={[]}
                collapsible={false}
                className="xp-pop sm:col-span-7"
                bodyClassName="p-2 bg-elevated"
              >
                <div className="w-full overflow-hidden rounded border border-line bg-surface flex items-center justify-center">
                  <img
                    src={branding.casualPortraitUrl || '/icons/xp/My Pictures.png'}
                    alt={`Casual portrait of ${branding.ownerName || 'Your Name'}`}
                    className="w-full max-h-[240px] object-contain"
                  />
                </div>
              </XpWindow>

              {nowPlaying.enabled !== false && (
                <XpWindow
                  title={nowPlaying.windowTitle || 'Now Playing'}
                  windowKey="nowPlaying"
                  menuItems={[]}
                  collapsible={false}
                  className="xp-pop sm:col-span-5"
                  bodyClassName="p-3.5 flex flex-col justify-between gap-3 h-full"
                >
                  <div className="space-y-1">
                    <div className="font-mono text-[10px] uppercase text-accent font-semibold">
                      {nowPlaying.eyebrow || 'CURRENT FOCUS'}
                    </div>
                    <div className="font-bold text-xs text-ink leading-snug">
                      {nowPlaying.title || 'B2B Business Dev @ HOTs Trading'}
                    </div>
                    <div className="text-[11px] text-muted">
                      {nowPlaying.subtitle || 'CRM, SQL, ERP Workflows & Brand Direction'}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="h-2 w-full rounded-full bg-elevated border border-line overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#2473EC] to-[#4AC92C]"
                        style={{ width: `${Math.max(0, Math.min(100, nowPlaying.progressPercent ?? 84))}%` }}
                      />
                    </div>
                    <div className="flex justify-between font-mono text-[10px] text-muted">
                      <span>{nowPlaying.startYear || '2016'}</span>
                      <span>{nowPlaying.endYear || '2026'}</span>
                    </div>
                  </div>
                </XpWindow>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
