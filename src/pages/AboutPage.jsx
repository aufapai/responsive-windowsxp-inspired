import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { aboutStore, LINKEDIN_ABOUT_DATA } from '../utils/adminStore';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { usePageMeta } from '../hooks/usePageMeta';
import XpWindow from '../components/xp/XpWindow';

const FALLBACK_DATA = LINKEDIN_ABOUT_DATA;

const AboutPage = () => {
  const { settings } = useSiteSettings();
  const branding = settings?.branding || {};
  const [aboutData, setAboutData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    aboutStore
      .get()
      .then((data) => {
        if (active) setAboutData(data && data.name ? data : FALLBACK_DATA);
      })
      .catch(() => {
        if (active) setAboutData(FALLBACK_DATA);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const data = aboutData || FALLBACK_DATA;

  usePageMeta({
    title: 'About & CV - B2B Business Development, CRM, SQL & Brand Design',
    description:
      'Full resume, experience, education, and skills powered by Windows XP & Frutiger Aero Portfolio CMS.',
    path: '/about',
    image: '/icons/xp/User Accounts.png',
    type: 'profile',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      mainEntity: { '@id': 'https://your-domain.com/#person' },
      url: 'https://your-domain.com/about',
    },
  });
  const order =
    Array.isArray(data.section_order) && data.section_order.length > 0
      ? data.section_order
      : FALLBACK_DATA.section_order;

  const renderSection = (sectionId) => {
    switch (sectionId) {
      case 'profile':
        return (
          <header
            key="profile"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8 border-b border-line items-stretch"
          >
            {/* Left Portrait Column: Uncropped Cutout (Ref 4) + Candid Portrait (Ref 5) */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="relative rounded-md border-2 border-line overflow-hidden bg-gradient-to-b from-[#6CC4FF] via-[#BCE6FF] to-[#E9F7FF] dark:from-[#12335E] dark:via-[#164275] dark:to-[#0E2440] p-3 pb-0 flex items-end justify-center group">
                <img
                  src={branding.cutoutPortraitUrl || '/icons/xp/My Computer.png'}
                  alt={data.name}
                  onError={(e) => { e.currentTarget.src = '/icons/xp/My Computer.png'; }}
                  className="w-full max-h-[380px] object-contain object-bottom drop-shadow-xl"
                />
                {/* Preserved Easter Egg Trigger */}
                <button
                  type="button"
                  onClick={() => {
                    const password = prompt(
                      'Selamat! Kamu menemukan Easter Egg.\n\nMasukkan password untuk melanjutkan:'
                    );
                    if (password === 'winxp-demo') {
                      window.location.href = '/x9k2m7p4q1s8';
                    } else if (password !== null) {
                      alert('Password salah! Coba hubungi yang punya website.');
                    }
                  }}
                  className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity px-2 py-1 rounded bg-surface/90 border border-line text-[11px] font-mono text-ink"
                  aria-label="Easter egg"
                >
                  ?
                </button>
              </div>

              <div className="rounded-md border border-line bg-elevated p-2">
                <img
                  src={branding.casualPortraitUrl || '/icons/xp/My Pictures.png'}
                  alt={`Portrait of ${data.name || branding.ownerName || 'Owner'}`}
                  onError={(e) => { e.currentTarget.src = '/icons/xp/My Pictures.png'; }}
                  className="w-full max-h-[300px] object-contain rounded bg-surface"
                />
              </div>
            </div>

            {/* Right Bio & Core Strengths Column */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-mono text-xs text-accent font-bold uppercase">
                      PROFILE &amp; CURRICULUM VITAE
                    </div>
                    <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-ink leading-tight">
                      {data.name}
                    </h1>
                    <p className="text-sm sm:text-base font-semibold text-accent">
                      {data.headline || data.title}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={data.social?.linkedin || 'https://linkedin.com'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="aero-btn min-h-[40px] inline-flex items-center px-4 py-2 text-xs font-bold"
                  >
                    LinkedIn Profile
                  </a>
                  <Link
                    to="/contact"
                    className="aero-btn-secondary min-h-[40px] inline-flex items-center px-4 py-2 text-xs font-semibold"
                  >
                    Contact Me
                  </Link>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="aero-btn-secondary min-h-[40px] inline-flex items-center px-4 py-2 text-xs font-semibold"
                  >
                    Print / Save PDF
                  </button>
                </div>

                <div className="p-5 rounded-md border border-line bg-elevated text-sm sm:text-base text-ink leading-relaxed whitespace-pre-line">
                  {data.bio}
                </div>
              </div>

              {/* Interests & Expertise Tags (Fixed Contrast!) */}
              {Array.isArray(data.skills) && data.skills.length > 0 && (
                <div className="space-y-2.5 pt-2">
                  <div className="font-mono text-xs font-bold uppercase text-muted">
                    Interests &amp; Core Expertise
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {data.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 rounded border border-line bg-elevated text-xs font-semibold text-ink"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </header>
        );

      case 'experience':
        if (!Array.isArray(data.experience) || data.experience.length === 0) return null;
        return (
          <section key="experience" className="space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-line">
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-ink">
                Work Experience
              </h2>
              <span className="font-mono text-xs text-muted font-semibold">
                {data.experience.length} Roles
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.experience.map((item, idx) => (
                <div
                  key={`${item.company}-${idx}`}
                  className="rounded-md border border-line bg-elevated p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display font-bold text-base sm:text-lg text-ink leading-snug">
                          {item.role}
                        </h3>
                        <p className="text-sm font-semibold text-accent">{item.company}</p>
                        {item.location && (
                          <p className="text-xs text-muted mt-0.5">{item.location}</p>
                        )}
                      </div>
                      <span className="px-2.5 py-1 rounded bg-surface border border-line font-mono text-[11px] font-semibold text-ink shrink-0 self-start">
                        {item.period}
                      </span>
                    </div>

                    {Array.isArray(item.details) && item.details.length > 0 && (
                      <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-ink/90 leading-relaxed">
                        {item.details.map((detail, dIdx) => (
                          <li key={dIdx}>{detail}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'education':
        if (!Array.isArray(data.education) || data.education.length === 0) return null;
        return (
          <section key="education" className="space-y-4">
            <div className="pb-2.5 border-b border-line">
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-ink">
                Education History
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.education.map((item, idx) => (
                <div
                  key={`${item.school}-${idx}`}
                  className="rounded-md border border-line bg-elevated p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div>
                    <h3 className="font-display font-bold text-base sm:text-lg text-ink">
                      {item.degree}
                    </h3>
                    {item.major && (
                      <p className="text-sm font-semibold text-accent mt-0.5">{item.major}</p>
                    )}
                    <p className="text-xs sm:text-sm text-muted mt-1">{item.school}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-surface border border-line font-mono text-xs font-semibold text-ink shrink-0 self-start">
                    {item.period}
                  </span>
                </div>
              ))}
            </div>
          </section>
        );

      case 'skills':
        if (!Array.isArray(data.custom_skills) || data.custom_skills.length === 0) return null;
        return (
          <section key="skills" className="space-y-4">
            <div className="pb-2.5 border-b border-line">
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-ink">
                Skills, Tools &amp; Languages
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.custom_skills.map((group, idx) => (
                <div
                  key={`${group.category}-${idx}`}
                  className="rounded-md border border-line bg-elevated p-5 space-y-3"
                >
                  <h3 className="font-mono text-xs font-bold uppercase text-muted">
                    {group.category}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(group.items || []).map((item, iIdx) => (
                      <span
                        key={iIdx}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-line bg-surface text-xs font-semibold text-ink"
                      >
                        <span
                          className="px-1.5 py-0.5 rounded text-[10px] font-mono text-white font-bold"
                          style={{ backgroundColor: item.bg || '#1F6AE1' }}
                        >
                          {item.text || item.name}
                        </span>
                        <span>{item.name}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'portfolio':
        if (!Array.isArray(data.portfolio_links) || data.portfolio_links.length === 0) return null;
        return (
          <section key="portfolio" className="space-y-4">
            <div className="pb-2.5 border-b border-line">
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-ink">
                Online Presence &amp; Links
              </h2>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {data.portfolio_links.map((link, idx) => (
                <a
                  key={idx}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="aero-btn-secondary min-h-[42px] inline-flex items-center px-4 py-2 text-xs font-bold"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </section>
        );

      case 'details':
        if (!data.details || Object.keys(data.details).length === 0) return null;
        return (
          <section key="details" className="space-y-4">
            <div className="pb-2.5 border-b border-line">
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-ink">
                Contact &amp; Personal Details
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.entries(data.details).map(([k, v]) => (
                <div key={k} className="p-4 rounded-md border border-line bg-elevated">
                  <div className="font-mono text-[11px] uppercase text-muted">{k}</div>
                  <div className="text-sm font-semibold text-ink mt-1 break-words">{v}</div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'achievements':
        if (!Array.isArray(data.achievements) || data.achievements.length === 0) return null;
        return (
          <section key="achievements" className="space-y-4">
            <div className="pb-2.5 border-b border-line">
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-ink">
                Key Achievements
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data.achievements.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-md border border-line bg-elevated text-sm text-ink leading-relaxed flex items-start gap-3"
                >
                  <span className="font-mono text-xs font-bold text-accent shrink-0 mt-0.5">
                    0{idx + 1}
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <main className="pt-20 pb-20 min-h-screen px-3 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <XpWindow
          title="About_Me.exe - Full Curriculum Vitae & Experience"
          subtitle="C:\Users\Desktop\Documents\About_Me.doc"
          windowKey="about"
          menuItems={['File', 'Profile', 'Experience', 'Education', 'Skills', 'Help']}
          statusLeft="Synced with Neon Postgres CMS"
          statusRight="Your Name"
          collapsible={false}
          bodyClassName="p-5 sm:p-8 md:p-10 space-y-10"
        >
          {loading ? (
            <div className="py-16 font-mono text-sm text-muted">
              Loading full profile from database...
            </div>
          ) : (
            order.map((sec) => renderSection(sec))
          )}
        </XpWindow>
      </div>
    </main>
  );
};

export default AboutPage;
