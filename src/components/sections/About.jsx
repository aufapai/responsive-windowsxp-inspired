import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { aboutStore } from '../../utils/adminStore';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import XpWindow from '../xp/XpWindow';

const TABS = [
  { id: 'overview', label: 'Overview & Strengths' },
  { id: 'experience', label: 'Work Experience' },
  { id: 'education', label: 'Education & Highlights' },
  { id: 'skills', label: 'Tools & Skills' },
];

const About = () => {
  const { settings } = useSiteSettings();
  const branding = settings?.branding || {};
  const [aboutData, setAboutData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    aboutStore
      .get()
      .then((data) => setAboutData(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const experiences = aboutData?.experience || [];
  const educations = aboutData?.education || [];
  const achievements = aboutData?.achievements || [];
  const customSkills = aboutData?.custom_skills || [];
  const coreSkills = aboutData?.skills || [];

  return (
    <section id="about" className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <XpWindow
          title="About_Me.exe - Personal Profile & Track Record"
          subtitle="C:\Users\Desktop\Documents\Profile"
          windowKey="about"
          helpText="Profile, work experience, education, and skills synced live with Neon Postgres CMS."
          menuItems={['Profile', 'Experience', 'Education', 'Skills']}
          statusLeft="Synced with Neon Postgres CMS"
          statusRight="Portfolio OS | Ready"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Classic XP Task Sidebar */}
            <aside className="lg:col-span-4 p-5 sm:p-6 bg-elevated border-b lg:border-b-0 lg:border-r border-line space-y-5">
              <div className="overflow-hidden rounded-md border-2 border-line bg-surface p-2">
                <img
                  src={branding.casualPortraitUrl || '/icons/xp/My Pictures.png'}
                  alt={aboutData?.name || branding.ownerName || 'Your Name'}
                  onError={(e) => { e.currentTarget.src = '/icons/xp/My Pictures.png'; }}
                  className="w-full max-h-[300px] object-contain rounded"
                />
              </div>

              <div className="space-y-1">
                <h2 className="font-display font-extrabold text-xl text-ink">
                  {aboutData?.name || "Your Name"}
                </h2>
                <p className="text-xs font-semibold text-accent">
                  {aboutData?.headline || aboutData?.title || 'Business Development & Growth Consultant'}
                </p>
              </div>

              <div className="p-3.5 rounded border border-line bg-surface space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-muted">Location</span>
                  <span className="font-semibold text-ink text-right">
                    {aboutData?.details?.location || 'Your City'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-muted">Email</span>
                  <a
                    href={`mailto:${aboutData?.social?.email || 'hello@your-domain.com'}`}
                    className="font-semibold text-accent hover:underline truncate"
                  >
                    {aboutData?.social?.email || 'hello@your-domain.com'}
                  </a>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-muted">Website</span>
                  <span className="font-semibold text-ink">your-domain.com</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  to="/about"
                  className="aero-btn min-h-[40px] flex-1 inline-flex items-center justify-center px-4 py-2 text-xs font-bold"
                >
                  Open Full CV Page
                </Link>
                <a
                  href={aboutData?.social?.linkedin || 'https://linkedin.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="aero-btn-secondary min-h-[40px] inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold"
                >
                  LinkedIn
                </a>
              </div>
            </aside>

            {/* Right Clean Readable Paper Pane with Functional Tabs */}
            <div className="lg:col-span-8 p-5 sm:p-8 bg-surface space-y-6">
              {/* Tab Strip */}
              <div
                className="flex flex-wrap gap-1.5 border-b border-line pb-3"
                role="tablist"
                aria-label="Profile Navigation"
              >
                {TABS.map((tab) => {
                  const selected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveTab(tab.id)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-t text-xs font-bold border transition-colors ${
                        selected
                          ? 'bg-accent text-accent-ink border-accent'
                          : 'bg-elevated text-muted border-line hover:text-ink'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {loading ? (
                <p className="font-mono text-sm text-muted py-8">Loading profile from database...</p>
              ) : (
                <>
                  {activeTab === 'overview' && (
                    <div className="space-y-5">
                      <div className="space-y-3 text-sm sm:text-base text-ink leading-relaxed whitespace-pre-line">
                        {aboutData?.bio ||
                          'Business Administration graduate (IPB University) specializing in B2B business development, CRM, SQL, ERP workflows, digital marketing, and brand design.'}
                      </div>

                      {coreSkills.length > 0 && (
                        <div className="pt-4 border-t border-line space-y-2.5">
                          <h3 className="font-mono text-xs uppercase text-muted font-semibold">
                            Core Capabilities
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {coreSkills.map((skill) => (
                              <span
                                key={skill}
                                className="px-3 py-1.5 rounded bg-elevated border border-line text-xs font-semibold text-ink"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'experience' && (
                    <div className="space-y-4">
                      {experiences.slice(0, 6).map((exp, idx) => (
                        <div
                          key={`${exp.company}-${idx}`}
                          className="p-4 rounded border border-line bg-elevated/60 space-y-2"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                            <div>
                              <h3 className="font-bold text-base text-ink">{exp.role}</h3>
                              <p className="text-xs font-semibold text-accent">{exp.company}</p>
                            </div>
                            <span className="font-mono text-xs text-muted shrink-0">
                              {exp.period}
                            </span>
                          </div>
                          {Array.isArray(exp.details) && exp.details.length > 0 && (
                            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-muted leading-relaxed">
                              {exp.details.slice(0, 3).map((d, i) => (
                                <li key={i}>{d}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'education' && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {educations.map((edu, idx) => (
                          <div
                            key={`${edu.school}-${idx}`}
                            className="p-4 rounded border border-line bg-elevated/70 space-y-1"
                          >
                            <div className="font-mono text-xs text-accent font-semibold">
                              {edu.period}
                            </div>
                            <div className="font-bold text-sm text-ink">{edu.school}</div>
                            <div className="text-xs text-muted">{edu.degree}</div>
                            {edu.major && <div className="text-xs text-muted">{edu.major}</div>}
                          </div>
                        ))}
                      </div>

                      {achievements.length > 0 && (
                        <div className="space-y-2.5">
                          <h3 className="font-mono text-xs uppercase text-muted font-semibold">
                            Pencapaian Terverifikasi
                          </h3>
                          <ul className="space-y-2">
                            {achievements.map((item, i) => (
                              <li
                                key={i}
                                className="p-3 rounded border border-line bg-elevated/50 text-sm text-ink"
                              >
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'skills' && (
                    <div className="space-y-5">
                      {customSkills.length > 0 ? (
                        customSkills.map((group) => (
                          <div key={group.category} className="space-y-2">
                            <h3 className="font-mono text-xs uppercase text-muted font-semibold">
                              {group.category}
                            </h3>
                            <div className="flex flex-wrap gap-2">
                              {(group.items || []).map((item) => (
                                <span
                                  key={item.name}
                                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-line bg-elevated text-xs font-semibold text-ink"
                                >
                                  <span
                                    className="px-1.5 py-0.5 rounded text-[10px] font-mono text-white font-bold"
                                    style={{ backgroundColor: item.bg || '#1F6AE1' }}
                                  >
                                    {item.text}
                                  </span>
                                  <span>{item.name}</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {coreSkills.map((s) => (
                            <span
                              key={s}
                              className="px-3 py-1.5 rounded border border-line bg-elevated text-xs font-semibold text-ink"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </XpWindow>
      </div>
    </section>
  );
};

export default About;
