import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { portfolioStore } from '../../utils/adminStore';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import XpWindow from './XpWindow';

const CategoryExplorerPage = ({
  categorySlug = '',
  windowTitle,
  folderPath,
  badgeLabel,
  heading,
  description,
  itemsPerPage = 6,
}) => {
  const { slug } = useParams();
  const { settings } = useSiteSettings();
  const resolvedSlug = categorySlug || slug || 'business';
  const matchedCat = (settings?.portfolioCategories || []).find((c) => c.id === resolvedSlug);
  const effectiveTitle = matchedCat ? `Portfolio Explorer - ${matchedCat.label}` : windowTitle;
  const effectiveHeading = matchedCat?.label || heading;
  const effectiveDesc = matchedCat?.description || description;
  const effectivePath = matchedCat ? `C:\\Portfolio\\Portfolio\\${matchedCat.path || resolvedSlug}` : folderPath;

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    portfolioStore
      .getByCategory(resolvedSlug)
      .then((data) => {
        if (active) setProjects(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setProjects([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [resolvedSlug]);

  usePageMeta({
    title: `${effectiveHeading} Portfolio`,
    description: `${effectiveDesc} Case studies and works by Your Name.`,
    path: `/${resolvedSlug}`,
  });

  const totalPages = Math.max(1, Math.ceil(projects.length / itemsPerPage));
  const currentProjects = projects.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const getSummary = (item) => {
    const raw = item.summary || item.description || '';
    return raw.replace(/<[^>]+>/g, ' ').replace(/[#*_`>-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 150);
  };

  return (
    <section className="pt-20 pb-20 min-h-screen px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <XpWindow
          title={effectiveTitle}
          subtitle={effectivePath}
          windowKey="portfolio"
          menuItems={['File', 'Edit', 'View', 'Favorites', 'Tools']}
          statusLeft={`${projects.length} item(s) | Page ${page} of ${totalPages}`}
          statusRight={badgeLabel}
          collapsible={false}
          bodyClassName="p-5 sm:p-8 space-y-6"
        >
          {/* Address & Header Bar */}
          <div className="pb-6 border-b border-line space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="px-2.5 py-1 rounded bg-elevated border border-line font-mono text-xs font-bold text-accent uppercase">
                {badgeLabel}
              </span>
              <Link
                to="/"
                className="aero-btn-secondary min-h-[36px] inline-flex items-center px-3.5 py-1 text-xs font-semibold"
              >
                Back to Desktop
              </Link>
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-ink tracking-tight">
              {effectiveHeading}
            </h1>
            <p className="text-sm sm:text-base text-muted max-w-2xl leading-relaxed">
              {effectiveDesc}
            </p>
          </div>

          {loading ? (
            <div className="py-16 font-mono text-sm text-muted">
              Loading projects from Neon Postgres...
            </div>
          ) : currentProjects.length === 0 ? (
            <div className="p-8 rounded border border-line bg-elevated space-y-2">
              <p className="font-bold text-ink">No projects in this category yet.</p>
              <p className="text-sm text-muted">
                Add a new project under <span className="font-mono">{resolvedSlug}</span> in Control Panel (/admin).
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {currentProjects.map((item, idx) => (
                  <Link
                    key={item.id || item.slug}
                    to={`/portfolio/${item.slug || item.id}`}
                    className="group rounded-md overflow-hidden border border-line bg-elevated hover:border-accent transition-colors flex flex-col"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden border-b border-line bg-surface">
                      <img
                        src={item.cover_image || item.image_url || '/images/project-business.jpg'}
                        alt={item.title}
                        onError={(e) => { e.currentTarget.src = '/images/project-business.jpg'; }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-3 bg-surface">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between font-mono text-xs text-muted">
                          <span className="text-accent font-bold">
                            {String((page - 1) * itemsPerPage + idx + 1).padStart(2, '0')}
                          </span>
                          <span>{item.status_label || 'Case Study'}</span>
                        </div>
                        <h2 className="font-display font-bold text-lg text-ink group-hover:text-accent transition-colors leading-snug">
                          {item.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-muted line-clamp-3 leading-relaxed">
                          {getSummary(item)}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-line flex items-center justify-between font-mono text-xs">
                        <span className="text-muted uppercase">{item.category}</span>
                        <span className="text-accent font-semibold">Open</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* High-Contrast Pagination Bar (Fixes Screenshot 3) */}
              {totalPages > 1 && (
                <div className="pt-6 border-t border-line flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="aero-btn-secondary min-h-[40px] px-5 py-2 text-xs font-bold disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <span className="px-4 py-1.5 rounded bg-elevated border border-line font-mono text-xs font-semibold text-ink">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="aero-btn min-h-[40px] px-5 py-2 text-xs font-bold disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </XpWindow>
      </div>
    </section>
  );
};

export default CategoryExplorerPage;
