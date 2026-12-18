import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { animate, stagger } from 'animejs';
import { blogStore } from '../utils/adminStore';
import { useAnimeScope } from '../hooks/useAnimeScope';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSiteSettings } from '../context/SiteSettingsContext';
import XpWindow from '../components/xp/XpWindow';

const Blog = () => {
  const { settings } = useSiteSettings();
  const [posts, setPosts] = useState([]);
  const [activeCat, setActiveCat] = useState('all');
  const [loading, setLoading] = useState(true);

  usePageMeta({
    title: 'Blog & Field Notes - Business Systems, B2B & Digital Marketing',
    description:
      'Case studies and field notes from Your Name covering B2B business development, CRM, SQL, Google Apps Script, workflow automation, and digital marketing.',
    path: '/blog',
  });

  useEffect(() => {
    blogStore
      .getPublished()
      .then((data) => setPosts(Array.isArray(data) ? data : []))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const fromSettings = (settings?.blogCategories || [])
      .filter((c) => c.enabled !== false)
      .map((c) => c.label);
    const fromPosts = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));
    const combined = Array.from(new Set([...fromSettings, ...fromPosts]));
    return ['all', ...combined];
  }, [settings?.blogCategories, posts]);

  const filteredPosts = useMemo(() => {
    if (activeCat === 'all') return posts;
    return posts.filter((p) => (p.category || '').toLowerCase() === activeCat.toLowerCase());
  }, [posts, activeCat]);

  const listRef = useAnimeScope(() => {
    if (loading || filteredPosts.length === 0) return;
    animate('.blog-item', {
      opacity: [0, 1],
      y: [18, 0],
      duration: 460,
      ease: 'outExpo',
      delay: stagger(55),
    });
  }, [loading, activeCat, filteredPosts.length]);

  return (
    <section ref={listRef} className="pt-20 pb-20 min-h-screen px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <XpWindow
          title="Blog_Reader.exe - All Articles & Case Write-ups"
          subtitle="C:\Portfolio\Blog"
          windowKey="blog"
          menuItems={['File', 'View', 'Bookmarks', 'Help']}
          statusLeft={`${filteredPosts.length} article(s) shown`}
          statusRight="Neon Postgres"
          bodyClassName="p-6 sm:p-10"
        >
          <header className="pb-6 border-b border-line space-y-4">
            <div className="space-y-2">
              <div className="font-mono text-xs text-accent font-semibold">WRITING &amp; CASE STUDIES</div>
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-ink">
                Blog &amp; Field Notes
              </h1>
              <p className="text-sm sm:text-base text-muted max-w-2xl">
                Practical notes on B2B business development, CRM and SQL operations, workflow automation,
                and digital marketing execution.
              </p>
            </div>

            {/* Dynamic Blog Category Tabs (Ref 4) */}
            <div className="flex flex-wrap gap-1.5 pt-1" role="tablist" aria-label="Filter blog categories">
              {categories.map((cat) => {
                const selected = activeCat === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveCat(cat)}
                    className={`min-h-[36px] px-3 py-1.5 rounded text-xs font-bold border transition-colors ${
                      selected ? 'aero-btn' : 'aero-btn-secondary hover:border-accent'
                    }`}
                  >
                    {cat === 'all' ? 'All Articles' : cat}
                  </button>
                );
              })}
            </div>
          </header>

          {loading && (
            <div className="py-16 font-mono text-sm text-muted">Loading articles...</div>
          )}

          {!loading && filteredPosts.length === 0 && (
            <div className="my-12 p-8 border border-line bg-surface space-y-2">
              <p className="font-semibold text-ink">No articles found in this category.</p>
              <p className="text-sm text-muted">
                Select another category or publish a new article from the Control Panel (/admin).
              </p>
            </div>
          )}

          {!loading && filteredPosts.length > 0 && (
            <div className="mt-10 space-y-6">
              {filteredPosts.map((post, idx) => {
                const cover = post.coverImage || post.cover_image;
                return (
                  <Link
                    key={post.id || post.slug}
                    to={`/blog/${post.slug || post.id}`}
                    className="blog-item group block border border-line bg-surface hover:border-accent transition-colors"
                  >
                    <article className="grid grid-cols-1 md:grid-cols-12">
                      {cover && (
                        <div className="md:col-span-5 aspect-[16/10] md:aspect-auto overflow-hidden border-b md:border-b-0 md:border-r border-line bg-elevated">
                          <img
                            src={cover}
                            alt={post.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className={`${cover ? 'md:col-span-7' : 'md:col-span-12'} p-6 sm:p-8 flex flex-col justify-between gap-4`}>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between font-mono text-xs text-muted">
                            <span className="text-accent">{String(idx + 1).padStart(2, '0')}</span>
                            <span>{post.category || 'Article'}</span>
                          </div>
                          <h2 className="font-display font-bold text-2xl text-ink group-hover:text-accent transition-colors leading-snug">
                            {post.title}
                          </h2>
                          <p className="text-sm text-muted leading-relaxed line-clamp-3">
                            {post.excerpt}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-line flex items-center justify-between font-mono text-xs text-muted">
                          <span>
                            {formatDate(post)} / {post.readTime || post.read_time || '5 min read'}
                          </span>
                          <span className="text-ink group-hover:text-accent">Read Article</span>
                        </div>
                      </div>
                    </article>
                  </Link>
                );
              })}
            </div>
          )}
        </XpWindow>
      </div>
    </section>
  );
};

function formatDate(post) {
  const dateStr = post.date || post.created_at?.split(' ')[0] || post.created_at?.split('T')[0] || '';
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export default Blog;
