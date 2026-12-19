import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { animate, stagger } from 'animejs';
import { portfolioStore } from '../../utils/adminStore';
import { useAnimeScope } from '../../hooks/useAnimeScope';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import XpWindow from '../xp/XpWindow';

const Projects = () => {
  const { settings } = useSiteSettings();
  const [projects, setProjects] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const categories = useMemo(() => {
    const configured = (settings?.portfolioCategories || []).filter((c) => c.enabled !== false);
    return [{ id: 'all', label: 'All Files', path: 'All' }, ...configured];
  }, [settings?.portfolioCategories]);

  const loadProjects = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await portfolioStore.getAll();
      setProjects(Array.isArray(data) ? data : []);
    } catch {
      setError('Failed to load portfolio projects from the database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  const flagship = filtered[0] || null;
  const restProjects = filtered.slice(1, 9);

  const listRef = useAnimeScope(() => {
    if (loading || filtered.length === 0) return;
    animate('.project-anim', {
      opacity: [0, 1],
      y: [14, 0],
      duration: 380,
      ease: 'outExpo',
      delay: stagger(35),
    });
  }, [activeCategory, loading, filtered.length]);

  const activePath = categories.find((c) => c.id === activeCategory)?.path || activeCategory || 'All';

  const getProjectLink = (project) => `/portfolio/${project.slug || project.id}`;

  const getSummary = (project) => {
    const raw = project.summary || project.description || '';
    return raw
      .replace(/<[^>]+>/g, ' ')
      .replace(/[#*_`>-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 170);
  };

  return (
    <section id="projects" className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto" ref={listRef}>
        <XpWindow
          title="Portfolio Explorer - Selected Works & Case Studies"
          subtitle={`C:\\Portfolio\\Portfolio\\${activePath}`}
          windowKey="portfolio"
          helpText="Projects and case studies are fetched live from Neon Postgres. Categories and items can be edited in Control Panel (/admin)."
          menuItems={['File', 'Edit', 'View', 'Favorites', 'Tools']}
          statusLeft={`${filtered.length} object(s) | Live from Neon Postgres`}
          statusRight="My Computer"
        >
          {/* Classic XP Address Bar + Category Toolbar */}
          <div className="px-4 sm:px-6 py-3 bg-elevated border-b border-line space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <span className="font-mono text-xs text-muted shrink-0">Address:</span>
              <div className="flex-1 px-3 py-1.5 rounded bg-surface border border-line font-mono text-xs text-ink truncate">
                C:\Portfolio\Portfolio\{activePath}
              </div>
            </div>

            <div
              className="flex flex-wrap gap-1.5"
              role="tablist"
              aria-label="Filter portfolio categories"
            >
              {categories.map((cat) => {
                const selected = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`min-h-[38px] px-3 py-1.5 rounded text-xs font-bold border transition-colors ${
                      selected
                        ? 'aero-btn'
                        : 'aero-btn-secondary hover:border-accent'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-5 sm:p-8 bg-surface">
            {/* Loading State (R-27) */}
            {loading && (
              <div className="py-12 font-mono text-sm text-muted">
                Loading projects from Neon Postgres...
              </div>
            )}

            {/* Error State (R-27) */}
            {!loading && error && (
              <div className="p-5 rounded border border-line bg-elevated flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <p className="text-sm text-ink">{error}</p>
                <button
                  type="button"
                  onClick={loadProjects}
                  className="aero-btn min-h-[40px] px-4 py-2 text-xs font-bold"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Empty State (R-27) */}
            {!loading && !error && filtered.length === 0 && (
              <div className="p-6 rounded border border-line bg-elevated space-y-3">
                <p className="text-base font-bold text-ink">
                  No projects found in this category yet.
                </p>
                <p className="text-sm text-muted">
                  Choose another category or add a new project from the Control Panel (/admin).
                </p>
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className="aero-btn-secondary min-h-[40px] px-4 py-2 text-xs font-semibold"
                >
                  Show All Projects
                </button>
              </div>
            )}

            {/* Flagship Featured Project */}
            {!loading && !error && flagship && (
              <div className="project-anim grid grid-cols-1 lg:grid-cols-12 rounded-md overflow-hidden border-2 border-line bg-elevated">
                <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto overflow-hidden border-b lg:border-b-0 lg:border-r border-line bg-surface">
                  <img
                    src={flagship.cover_image || flagship.image_url || '/images/project-business.jpg'}
                    alt={flagship.title}
                    onError={(e) => { e.currentTarget.src = '/images/project-business.jpg'; }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="lg:col-span-6 p-5 sm:p-7 flex flex-col justify-between gap-4 bg-surface">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="font-bold text-accent">01 / FEATURED CASE STUDY</span>
                      <span className="text-muted uppercase">{flagship.category}</span>
                    </div>
                    <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-ink leading-snug">
                      {flagship.title}
                    </h3>
                    <p className="text-sm sm:text-base text-muted leading-relaxed">
                      {getSummary(flagship)}
                    </p>
                    {Array.isArray(flagship.tools) && flagship.tools.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {flagship.tools.slice(0, 4).map((tool) => (
                          <span
                            key={tool}
                            className="px-2.5 py-1 rounded bg-elevated border border-line text-xs font-mono text-ink"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-line flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-muted">
                      {flagship.status_label || 'Verified Case Study'}
                    </span>
                    <Link
                      to={getProjectLink(flagship)}
                      className="aero-btn min-h-[40px] inline-flex items-center px-4 py-2 text-xs font-bold"
                    >
                      View Case Study
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* Clean Readable Project Grid */}
            {!loading && !error && restProjects.length > 0 && (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {restProjects.map((project, idx) => (
                  <Link
                    key={project.id || project.slug}
                    to={getProjectLink(project)}
                    className="project-anim group rounded-md overflow-hidden border border-line bg-elevated hover:border-accent transition-colors flex flex-col"
                  >
                    <div className="aspect-[16/10] overflow-hidden border-b border-line bg-surface">
                      <img
                        src={project.cover_image || project.image_url || '/images/project-business.jpg'}
                        alt={project.title}
                        onError={(e) => { e.currentTarget.src = '/images/project-business.jpg'; }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3 bg-surface">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between font-mono text-[11px] text-muted">
                          <span className="text-accent font-bold">
                            {String(idx + 2).padStart(2, '0')}
                          </span>
                          <span className="uppercase">{project.category}</span>
                        </div>
                        <h3 className="font-display font-bold text-base text-ink group-hover:text-accent transition-colors leading-snug">
                          {project.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-muted line-clamp-2 leading-relaxed">
                          {getSummary(project)}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-line flex items-center justify-between font-mono text-[11px]">
                        <span className="text-muted">{project.status_label || 'Case Study'}</span>
                        <span className="text-accent font-semibold">Open</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </XpWindow>
      </div>
    </section>
  );
};

export default Projects;
