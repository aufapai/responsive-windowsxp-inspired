import React from 'react';
import { Link } from 'react-router-dom';
import { useSiteSettings } from '../../context/SiteSettingsContext';

const Footer = () => {
  const { settings } = useSiteSettings();
  const branding = settings?.branding || {};
  const seoGeo = settings?.seoGeo || {};

  return (
    <footer className="pb-16 pt-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto xp-window px-4 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="font-display font-bold text-sm text-ink">
            {branding.ownerName || "Your Name"} / {branding.siteName || 'MyPortfolio_OS'}
          </div>
          <p className="text-xs text-muted font-mono">
            {branding.locationLabel || 'Your City, Country'} | {branding.footerNote || 'Powered by Neon Postgres + Anime.js v4'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold">
          <Link to="/about" className="text-muted hover:text-accent transition-colors">
            About &amp; CV
          </Link>
          <Link to="/business" className="text-muted hover:text-accent transition-colors">
            Portfolio
          </Link>
          <Link to="/blog" className="text-muted hover:text-accent transition-colors">
            Blog
          </Link>
          {seoGeo.linkedinUrl && (
            <a
              href={seoGeo.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted hover:text-accent transition-colors"
            >
              LinkedIn
            </a>
          )}
          <a
            href={`mailto:${seoGeo.email || 'hello@your-domain.com'}`}
            className="text-muted hover:text-accent transition-colors"
          >
            Email
          </a>
        </div>
      </div>
      <div className="max-w-7xl mx-auto mt-2 px-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/85 drop-shadow-sm">
        <span>
          Template by{' '}
          <a
            href="https://aufarafii.my.id"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-white font-semibold"
          >
            Aufa Rafii Hadibrata (@aufapai)
          </a>
          {' · '}
          <a
            href="mailto:aufatea1@gmail.com"
            className="underline hover:text-white"
          >
            aufatea1@gmail.com
          </a>
        </span>
        <span className="flex flex-wrap items-center gap-2">
          <a
            href="https://github.com/ashexs/FrutigerAero/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-white"
          >
            Frutiger Aero
          </a>
          {' · '}
          <a
            href="https://github.com/marchmountain/-Windows-XP-High-Resolution-Icon-Pack/releases/tag/02"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-white"
          >
            XP Icon Pack
          </a>
        </span>
      </div>
    </footer>
  );
};

export default Footer;
