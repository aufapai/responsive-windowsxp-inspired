import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { blogStore } from '../../utils/adminStore';
import XpWindow from '../xp/XpWindow';

const LatestBlog = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    blogStore
      .getPublished()
      .then((data) => setPosts(Array.isArray(data) ? data.slice(0, 4) : []))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section id="writing" className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <XpWindow
          title="Blog_Reader.exe - Articles, Notes & Case Write-ups"
          subtitle="C:\Portfolio\Blog"
          windowKey="blog"
          helpText="Click any article to read it inside the Microsoft Word XP Document Reader."
          menuItems={['File', 'View', 'Bookmarks', 'Help']}
          statusLeft={`${posts.length} article(s) published`}
          statusRight="RSS / Neon CMS"
          bodyClassName="p-5 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-line">
            <div className="space-y-1">
              <div className="font-mono text-xs text-accent font-semibold">
                RECENT WRITINGS &amp; PLAYBOOKS
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-ink">
                Blog &amp; Field Notes
              </h2>
            </div>
            <Link
              to="/blog"
              className="aero-btn-secondary min-h-[40px] inline-flex items-center px-4 py-2 text-xs font-bold"
            >
              View All Articles
            </Link>
          </div>

          {loading && (
            <div className="py-10 font-mono text-sm text-muted">Loading latest articles...</div>
          )}

          {!loading && posts.length === 0 && (
            <div className="py-10 text-sm text-muted">
              No published articles yet. Add your first post from the Control Panel (/admin).
            </div>
          )}

          {!loading && posts.length > 0 && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
              {posts.map((post, idx) => {
                const cover = post.coverImage || post.cover_image;
                return (
                  <Link
                    key={post.id || post.slug}
                    to={`/blog/${post.slug}`}
                    className="group rounded-md overflow-hidden border border-line bg-elevated hover:border-accent transition-colors flex flex-col"
                  >
                    {cover && (
                      <div className="aspect-[16/9] overflow-hidden border-b border-line bg-surface">
                        <img
                          src={cover}
                          alt={post.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-5 flex-1 flex flex-col justify-between gap-3 bg-surface">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between font-mono text-xs text-muted">
                          <span className="text-accent font-bold">0{idx + 1}</span>
                          <span>{post.category || 'Notes'}</span>
                        </div>
                        <h3 className="font-display font-bold text-lg text-ink group-hover:text-accent transition-colors leading-snug">
                          {post.title}
                        </h3>
                        <p className="text-sm text-muted line-clamp-3 leading-relaxed">
                          {post.excerpt}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-line flex items-center justify-between font-mono text-xs text-muted">
                        <span>{post.readTime || post.read_time || '5 min read'}</span>
                        <span className="text-accent font-semibold">Read Article</span>
                      </div>
                    </div>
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

export default LatestBlog;
