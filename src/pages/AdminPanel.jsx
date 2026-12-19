import React, { useState, useEffect, useCallback } from 'react';
import { adminAuth, blogStore, cvStore, aboutStore, trafficStore, messageStore, portfolioStore, mediaStore, settingsStore } from '../utils/adminStore';
import XpWelcomeScreen from '../components/xp/XpWelcomeScreen';
import { SettingsCategoryEditor } from '../components/admin/SettingsCategoryEditors';
import TaskManagerTraffic from '../components/admin/TaskManagerTraffic';
import RichHtmlEditor from '../components/admin/RichHtmlEditor';
import XpAdminPopupWindow from '../components/admin/XpAdminPopupWindow';
import MediaManagerModal, { MediaManagerPanel } from '../components/admin/MediaManagerModal';
import { normalizeWhatsAppNumber, buildWhatsAppReplyUrl, buildMailtoReplyUrl, buildTelUrl } from '../utils/contactLinks';
import { useSiteSettings } from '../context/SiteSettingsContext';

// ─── WINDOWS XP ADMIN LOGIN SCREEN ──────────────────
const LoginScreen = ({ onLogin }) => {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAdminSubmit = async (email, password) => {
    setLoading(true);
    setError('');
    const result = await adminAuth.login(email, password);
    setLoading(false);
    if (result.success) {
      onLogin();
      return true;
    }
    setError(result.error || 'Email atau password salah');
    return false;
  };

  return (
    <XpWelcomeScreen
      mode="admin"
      onAdminSubmit={handleAdminSubmit}
      error={error}
      loading={loading}
    />
  );
};

// ─── DASHBOARD TAB ──────────────────────────────────
const DashboardTab = ({ blogs, stats, messages }) => {
  const cards = [
    { label: 'Total Blog Posts', value: blogs.length, icon: '📝', color: 'from-violet-500 to-purple-600' },
    { label: 'Unread Messages', value: messages?.length || 0, icon: '📨', color: 'from-emerald-500 to-teal-600' },
    { label: 'Total Page Views', value: stats.totalViews, icon: '👀', color: 'from-cyan-500 to-blue-600' },
    { label: 'Today Views', value: stats.todayViews, icon: '📅', color: 'from-amber-500 to-orange-600' },
  ];
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">Dashboard Overview</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <div key={i} className="bg-white/[0.03] backdrop-blur-sm rounded-2xl border border-white/[0.06] p-5 hover:border-white/[0.12] transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{card.icon}</span>
              <div className={`px-2 py-1 rounded-lg bg-gradient-to-r ${card.color} text-xs font-bold text-white`}>LIVE</div>
            </div>
            <p className="text-3xl font-bold text-white mb-1">{card.value}</p>
            <p className="text-sm text-white/40">{card.label}</p>
          </div>
        ))}
      </div>
      <div className="bg-white/[0.03] backdrop-blur-sm rounded-2xl border border-white/[0.06] p-6">
        <h3 className="text-lg font-semibold text-white mb-4">📋 Recent Blog Posts</h3>
        <div className="space-y-3">
          {blogs.slice(0, 5).map((blog) => (
            <div key={blog.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
              <div className="flex items-center gap-3"><div className={`w-2 h-2 rounded-full ${blog.published ? 'bg-emerald-400' : 'bg-amber-400'}`} /><div><p className="text-sm text-white font-medium">{blog.title}</p><p className="text-xs text-white/40">{blog.category} • {blog.date || blog.created_at?.split(' ')[0]}</p></div></div>
              <span className={`text-xs px-2 py-1 rounded-lg ${blog.published ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>{blog.published ? 'Published' : 'Draft'}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white/[0.03] backdrop-blur-sm rounded-2xl border border-white/[0.06] p-6">
          <h3 className="text-lg font-semibold text-white mb-4">🌐 Top Pages</h3>
          {stats.pageViews.slice(0, 5).map((pv, i) => (<div key={i} className="flex items-center justify-between text-sm mb-1"><span className="text-white/60 truncate max-w-[200px]">{pv.page}</span><span className="text-white font-medium">{pv.views}</span></div>))}
          {stats.pageViews.length === 0 && <p className="text-white/30 text-sm">No data yet — traffic dari website utama akan muncul di sini</p>}
        </div>
        <div className="bg-white/[0.03] backdrop-blur-sm rounded-2xl border border-white/[0.06] p-6">
          <h3 className="text-lg font-semibold text-white mb-4">📱 Referrers</h3>
          {stats.referrers.slice(0, 5).map((ref, i) => (<div key={i} className="flex items-center justify-between text-sm mb-1"><span className="text-white/60 truncate max-w-[200px]">{ref.source}</span><span className="text-white font-medium">{ref.views}</span></div>))}
          {stats.referrers.length === 0 && <p className="text-white/30 text-sm">No data yet</p>}
        </div>
      </div>
    </div>
  );
};

// ─── BLOG EDITOR TAB ────────────────────────────────
const BlogsTab = ({ blogs, onRefresh, popupState, onPopupStateChange }) => {
  const { settings } = useSiteSettings();
  const blogCats = (settings?.blogCategories || []).filter((c) => c.enabled !== false);
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [form, setForm] = useState({ title: '', category: blogCats[0]?.label || 'Business Strategy', excerpt: '', content: '', cover_image: '', author: 'Your Name', read_time: '5 min read', published: 1 });

  const handleBlogCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    const res = await mediaStore.uploadImage(file);
    if (res.ok) {
      setForm((prev) => ({ ...prev, cover_image: res.url }));
    } else {
      setUploadError(res.error);
    }
    setUploading(false);
  };

  const closeEditor = () => {
    setEditing(null);
    onPopupStateChange?.(null);
  };

  const startNew = () => {
    setForm({ title: '', category: blogCats[0]?.label || '', excerpt: '', content: '', cover_image: '', author: settings?.branding?.ownerName || 'Your Name', read_time: '5 min read', published: 1 });
    setEditing('new');
    onPopupStateChange?.({ type: 'blog', title: 'New Blog Post - Notepad', minimized: false });
  };
  const startEdit = (blog) => {
    setForm({ title: blog.title, category: blog.category, excerpt: blog.excerpt, content: blog.content || '', cover_image: blog.cover_image || blog.coverImage || '', author: blog.author, read_time: blog.read_time || blog.readTime || '5 min read', published: blog.published ? 1 : 0 });
    setEditing(blog.id);
    onPopupStateChange?.({ type: 'blog', title: `${blog.title || 'Untitled'} - Notepad`, minimized: false });
  };

  const handleSave = async () => {
    if (!form.title.trim()) return alert('Title is required');
    if (editing === 'new') {
      await blogStore.save({ ...form });
    } else {
      await blogStore.save({ ...form, id: editing });
    }
    closeEditor();
    onRefresh();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Hapus blog post ini?')) {
      await blogStore.delete(id);
      onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">📝 Blog Posts</h2>
        <button onClick={startNew} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white font-semibold hover:from-violet-500 hover:to-cyan-500 transition-all shadow-lg shadow-violet-500/25 text-sm">+ New Post</button>
      </div>
      <div className="space-y-3">
        {blogs.map((blog) => (
          <div key={blog.id} className="bg-white/[0.03] backdrop-blur-sm rounded-2xl border border-white/[0.06] p-5 hover:border-white/[0.12] transition-all">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1"><div className={`w-2 h-2 rounded-full ${blog.published ? 'bg-emerald-400' : 'bg-amber-400'}`} /><span className={`text-xs px-2 py-0.5 rounded-lg ${blog.published ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>{blog.published ? 'Published' : 'Draft'}</span><span className="text-xs text-white/30">{blog.category}</span></div>
                <h3 className="text-white font-semibold truncate">{blog.title}</h3>
                <p className="text-sm text-white/40 truncate mt-1">{blog.excerpt}</p>
                <p className="text-xs text-white/20 mt-2">{blog.date || blog.created_at?.split(' ')[0]} • {blog.read_time || blog.readTime} • by {blog.author}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => startEdit(blog)} className="px-4 py-2 rounded-xl bg-white/[0.06] text-white/60 hover:bg-violet-500/20 hover:text-violet-400 transition-all text-sm">✏️ Edit</button>
                <button onClick={() => handleDelete(blog.id)} className="px-4 py-2 rounded-xl bg-white/[0.06] text-white/60 hover:bg-red-500/20 hover:text-red-400 transition-all text-sm">🗑️</button>
              </div>
            </div>
          </div>
        ))}
        {blogs.length === 0 && <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">📝</p><p>No blog posts yet</p></div>}
      </div>

      {editing && (
        <XpAdminPopupWindow
          title={`${form.title || (editing === 'new' ? 'New Blog Post' : 'Untitled')} - Blog Notepad`}
          icon="/icons/xp/Notepad.png"
          minimized={Boolean(popupState?.minimized)}
          zIndex={popupState?.zIndex || 115}
          onFocus={() => onPopupStateChange?.((prev) => prev ? { ...prev, focused: true } : prev)}
          onMinimize={() => onPopupStateChange?.((prev) => prev ? { ...prev, minimized: true } : prev)}
          onClose={closeEditor}
          menuItems={['File', 'Edit', 'Insert (WebP/Video)', 'View', 'Help']}
          statusLeft={uploading ? 'Compressing & uploading...' : 'Ready | Auto-WebP & Video'}
          statusRight={`${String(form.content || '').length} chars`}
        >
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div><label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Title</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-violet-500/50 transition-all" placeholder="Blog title..." /></div>
              <div>
                <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Category</label>
                <div className="flex gap-2">
                  <select
                    value={blogCats.some((c) => c.label === form.category) ? form.category : 'custom'}
                    onChange={(e) => setForm({ ...form, category: e.target.value === 'custom' ? '' : e.target.value })}
                    className="flex-1 px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50 transition-all"
                  >
                    {blogCats.map((c) => (
                      <option key={c.id} value={c.label} className="bg-[#0a0a1a]">{c.label}</option>
                    ))}
                    <option value="custom" className="bg-[#0a0a1a]">+ Custom Category...</option>
                  </select>
                  {!blogCats.some((c) => c.label === form.category) && (
                    <input
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="flex-1 px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-violet-500/50 transition-all"
                      placeholder="Custom category..."
                    />
                  )}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div><label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Author</label><input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50 transition-all" /></div>
              <div><label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Read Time</label><input value={form.read_time} onChange={(e) => setForm({ ...form, read_time: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50 transition-all" /></div>
              <div><label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Status</label><select value={form.published} onChange={(e) => setForm({ ...form, published: parseInt(e.target.value) })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50 transition-all"><option value="1" className="bg-[#0a0a1a]">Published</option><option value="0" className="bg-[#0a0a1a]">Draft</option></select></div>
            </div>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label className="block text-xs font-medium text-white/50 uppercase tracking-wider">Cover Image (Auto WebP)</label>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setMediaPickerOpen(true)} className="px-3 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-xs text-cyan-200 font-medium transition-all">
                    Media Library
                  </button>
                  <label className="cursor-pointer px-3 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] text-xs text-white font-medium transition-all">
                    {uploading ? 'Compressing...' : 'Upload WebP'}
                    <input type="file" accept="image/*" onChange={handleBlogCoverUpload} className="hidden" disabled={uploading} />
                  </label>
                </div>
              </div>
              <input value={form.cover_image} onChange={(e) => setForm({ ...form, cover_image: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-violet-500/50 transition-all" placeholder="https://..." />
              {uploadError && <p className="mt-2 text-xs text-amber-400">{uploadError}</p>}
              {form.cover_image && <img src={form.cover_image} alt="preview" className="mt-3 h-32 w-full object-cover rounded-xl border border-white/[0.06]" />}
            </div>
            <div><label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Excerpt</label><textarea value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} rows={2} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-violet-500/50 transition-all resize-none" /></div>
            <div>
              <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">
                Content (Compose / HTML Source / Live Preview)
              </label>
              <RichHtmlEditor
                value={form.content}
                onChange={(val) => setForm({ ...form, content: val })}
                placeholder="Write your blog article here..."
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={handleSave} className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white font-semibold hover:from-violet-500 hover:to-cyan-500 transition-all shadow-lg shadow-violet-500/25">💾 Save Post</button>
              <button onClick={closeEditor} className="px-6 py-3 rounded-xl bg-white/[0.06] text-white/60 hover:bg-white/[0.1] transition-all">Close</button>
            </div>
          </div>
          <MediaManagerModal
            isOpen={mediaPickerOpen}
            onClose={() => setMediaPickerOpen(false)}
            accept="image"
            onSelect={(url) => setForm((prev) => ({ ...prev, cover_image: url }))}
          />
        </XpAdminPopupWindow>
      )}
    </div>
  );
};

// ─── PORTFOLIO EDITOR TAB ───────────────────────────
const PortfolioTab = ({ projects, onRefresh, popupState, onPopupStateChange }) => {
  const { settings } = useSiteSettings();
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'business', image_url: '', description: '', external_link: '', tools: '', status_label: '', featured: false });

  const uniqueCategories = Array.from(new Set(projects.map(p => p.category))).filter(Boolean);
  const configuredCategories = (settings?.portfolioCategories || []).map((c) => ({ id: c.id, label: c.label }));
  const baseCategories = configuredCategories.length > 0 ? configuredCategories : [
    { id: 'business', label: 'Business & Systems' },
    { id: 'graphic-design', label: 'Graphic Design' },
    { id: 'digital-marketing', label: 'Digital Marketing' },
    { id: 'ui-ux', label: 'UI/UX' },
    { id: 'streetwear', label: 'Streetwear' }
  ];
  const categories = [
    ...baseCategories,
    ...uniqueCategories.filter(cat => !baseCategories.some(bc => bc.id === cat)).map(cat => ({
      id: cat,
      label: cat.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
    }))
  ];

  const closeEditor = () => {
    setEditing(null);
    onPopupStateChange?.(null);
  };

  const startNew = () => {
    setUploadError('');
    setForm({ title: '', category: 'business', image_url: '', description: '', external_link: '', tools: '', status_label: '', featured: false });
    setEditing('new');
    onPopupStateChange?.({ type: 'portfolio', title: 'New Project - Notepad', minimized: false });
  };
  const startEdit = (p) => {
    setUploadError('');
    setForm({
      title: p.title || '',
      category: p.category || 'business',
      image_url: p.cover_image || p.image_url || '',
      description: p.content_md || p.description || '',
      external_link: p.external_link || '',
      tools: Array.isArray(p.tools) ? p.tools.join(', ') : (p.tools || ''),
      status_label: p.status_label || '',
      featured: Boolean(p.featured),
    });
    setEditing(p.id);
    onPopupStateChange?.({ type: 'portfolio', title: `${p.title || 'Project'} - Notepad`, minimized: false });
  };

  const handleProjectImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    const res = await mediaStore.uploadImage(file);
    if (res.ok) {
      setForm((prev) => ({ ...prev, image_url: res.url }));
    } else {
      setUploadError(res.error);
    }
    setUploading(false);
  };

  const handleSave = async () => {
    if (!form.title.trim()) return alert('Title is required');
    await portfolioStore.save({ ...form, id: editing === 'new' ? undefined : editing });
    closeEditor();
    onRefresh();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Hapus proyek ini?')) {
      await portfolioStore.delete(id);
      onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">🎨 Portfolio Projects</h2>
        <button onClick={startNew} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white font-semibold hover:from-violet-500 hover:to-cyan-500 transition-all text-sm">+ New Project</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map(p => (
          <div key={p.id} className="bg-white/[0.03] backdrop-blur-sm rounded-2xl border border-white/[0.06] overflow-hidden hover:border-white/[0.12] transition-all group">
            <div className="h-40 relative">
              <img src={p.cover_image || p.image_url || '/images/project-business.jpg'} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all" />
              <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded-lg text-[10px] text-white uppercase tracking-wider border border-white/10">{p.category.replace('-', ' ')}</div>
            </div>
            <div className="p-4">
              <h3 className="text-white font-semibold truncate mb-1">{p.title}</h3>
              <p className="text-xs text-white/40 line-clamp-2 mb-4">{p.description}</p>
              <div className="flex gap-2">
                <button onClick={() => startEdit(p)} className="flex-1 py-2 rounded-xl bg-white/[0.06] text-white/60 hover:bg-violet-500/20 hover:text-violet-400 transition-all text-xs">✏️ Edit</button>
                <button onClick={() => handleDelete(p.id)} className="flex-1 py-2 rounded-xl bg-white/[0.06] text-white/60 hover:bg-red-500/20 hover:text-red-400 transition-all text-xs">🗑️ Delete</button>
              </div>
            </div>
          </div>
        ))}
        {projects.length === 0 && <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">🎨</p><p>No projects yet</p></div>}
      </div>

      {editing && (
        <XpAdminPopupWindow
          title={`${form.title || (editing === 'new' ? 'New Project' : 'Untitled')} - Project Notepad`}
          icon="/icons/xp/Notepad.png"
          minimized={Boolean(popupState?.minimized)}
          zIndex={popupState?.zIndex || 115}
          onFocus={() => onPopupStateChange?.((prev) => prev ? { ...prev, focused: true } : prev)}
          onMinimize={() => onPopupStateChange?.((prev) => prev ? { ...prev, minimized: true } : prev)}
          onClose={closeEditor}
          menuItems={['File', 'Edit', 'Insert (WebP/Video)', 'View', 'Help']}
          statusLeft={uploading ? 'Compressing & uploading...' : 'Ready | Auto-WebP & Video'}
          statusRight={`${String(form.description || '').length} chars`}
        >
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div><label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Project Title</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50" /></div>
              <div>
                <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Category</label>
                <div className="flex gap-2">
                  <select value={categories.some(c => c.id === form.category) ? form.category : 'custom'} onChange={(e) => setForm({ ...form, category: e.target.value === 'custom' ? '' : e.target.value })} className="flex-1 px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50">
                    {categories.map(c => <option key={c.id} value={c.id} className="bg-[#0a0a1a]">{c.label}</option>)}
                    <option value="custom" className="bg-[#0a0a1a]">+ Enter Custom Category...</option>
                  </select>
                  {(!categories.some(c => c.id === form.category) || form.category === '') && (
                    <input 
                      placeholder="Enter slug (e.g. streetwear)..." 
                      value={form.category} 
                      onChange={(e) => setForm({ ...form, category: e.target.value.toLowerCase().replace(/\s+/g, '-') })} 
                      className="flex-1 px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50"
                    />
                  )}
                </div>
              </div>
            </div>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label className="block text-xs font-medium text-white/50 uppercase tracking-wider">Cover Image (Auto WebP)</label>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setMediaPickerOpen(true)} className="px-3 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-xs text-cyan-200 font-medium transition-all">
                    Media Library
                  </button>
                  <label className="cursor-pointer px-3 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] text-xs text-white font-medium transition-all">
                    {uploading ? 'Compressing...' : 'Upload WebP'}
                    <input type="file" accept="image/*" onChange={handleProjectImageUpload} className="hidden" disabled={uploading} />
                  </label>
                </div>
              </div>
              <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50" placeholder="/images/project-x.png or https://..." />
              {uploadError && <p className="mt-2 text-xs text-amber-400">{uploadError}</p>}
              {form.image_url && <img src={form.image_url} alt="preview" className="mt-3 h-32 object-cover rounded-xl border border-white/[0.06]" />}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div><label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Tools (comma separated)</label><input value={form.tools} onChange={(e) => setForm({ ...form, tools: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50" placeholder="AppSheet, Figma, Neon" /></div>
              <div><label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Status Label</label><input value={form.status_label} onChange={(e) => setForm({ ...form, status_label: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50" placeholder="Shipped / Implemented" /></div>
              <div className="flex items-end pb-3">
                <label className="inline-flex items-center gap-2 text-sm text-white cursor-pointer">
                  <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="w-4 h-4 accent-lime-400" />
                  <span>Featured di Homepage</span>
                </label>
              </div>
            </div>
            <div><label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">External Link (Optional)</label><input value={form.external_link} onChange={(e) => setForm({ ...form, external_link: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50" placeholder="https://..." /></div>
            <div>
              <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">
                Case Study / Project Details (Compose / HTML Source / Live Preview)
              </label>
              <RichHtmlEditor
                value={form.description}
                onChange={(val) => setForm({ ...form, description: val })}
                placeholder="Write your project case study here..."
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={handleSave} className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white font-semibold hover:from-violet-500 hover:to-cyan-500 transition-all shadow-lg shadow-violet-500/25">💾 Save Project</button>
              <button onClick={closeEditor} className="px-6 py-3 rounded-xl bg-white/[0.06] text-white/60 hover:bg-white/[0.1] transition-all">Close</button>
            </div>
          </div>
          <MediaManagerModal
            isOpen={mediaPickerOpen}
            onClose={() => setMediaPickerOpen(false)}
            accept="image"
            onSelect={(url) => setForm((prev) => ({ ...prev, image_url: url }))}
          />
        </XpAdminPopupWindow>
      )}
    </div>
  );
};

// ─── MESSAGES TAB ───────────────────────────────────
const MessagesTab = ({ messages, onRefresh }) => {
  const handleDelete = async (id) => {
    if (window.confirm('Delete message?')) {
      await messageStore.delete(id);
      onRefresh();
    }
  };

  const handleStatusToggle = async (m) => {
    const nextStatus = m.status === 'replied' ? 'read' : 'replied';
    await messageStore.updateStatus(m.id, nextStatus);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">📨 Contact Messages</h2>
      </div>
      <div className="space-y-3">
        {messages.map((m) => {
          const waUrl = buildWhatsAppReplyUrl(m);
          const telUrl = buildTelUrl(m.phone || '');
          const mailUrl = buildMailtoReplyUrl(m);
          const hasValidWa = Boolean(normalizeWhatsAppNumber(m.phone || ''));
          const statusColor =
            m.status === 'replied'
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
              : m.status === 'read'
                ? 'bg-sky-500/15 text-sky-300 border-sky-400/30'
                : 'bg-amber-500/15 text-amber-300 border-amber-400/30';

          return (
            <div key={m.id} className="bg-white/[0.03] backdrop-blur-sm rounded-2xl border border-white/[0.06] p-5 relative overflow-hidden group">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-white font-medium">{m.subject || 'No Subject'}</h3>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase border ${statusColor}`}>
                      {m.status || 'unread'}
                    </span>
                  </div>
                  <p className="text-xs text-white/60">
                    From: <span className="text-white font-semibold">{m.name}</span> ({m.email})
                    {m.phone ? ` • 📱 ${m.phone}` : ''} • {new Date(m.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {hasValidWa && waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => messageStore.updateStatus(m.id, 'replied').then(() => onRefresh())}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 transition-all text-xs font-semibold"
                    >
                      Reply WhatsApp
                    </a>
                  )}
                  {telUrl && (
                    <a
                      href={telUrl}
                      className="px-3 py-1.5 rounded-lg bg-sky-500/20 text-sky-300 hover:bg-sky-500/30 transition-all text-xs font-semibold"
                    >
                      Call
                    </a>
                  )}
                  {mailUrl && (
                    <a
                      href={mailUrl}
                      onClick={() => messageStore.updateStatus(m.id, 'replied').then(() => onRefresh())}
                      className="px-3 py-1.5 rounded-lg bg-violet-500/20 text-violet-300 hover:bg-violet-500/30 transition-all text-xs font-semibold"
                    >
                      Reply Email
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleStatusToggle(m)}
                    className="px-3 py-1.5 rounded-lg bg-white/[0.06] text-white/75 hover:bg-white/15 transition-all text-xs"
                  >
                    {m.status === 'replied' ? 'Unmark Replied' : 'Mark Replied'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(m.id)}
                    className="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all text-xs"
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="p-3 mt-3 bg-black/20 rounded-xl border border-white/5 text-sm text-white/70 whitespace-pre-wrap">{m.message}</div>
            </div>
          );
        })}
        {messages.length === 0 && <div className="text-center py-16 text-white/30"><p className="text-4xl mb-3">📭</p><p>No messages yet</p></div>}
      </div>
    </div>
  );
};

// ─── CV EDITOR TAB ──────────────────────────────────
const CvTab = () => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const loadCv = async () => {
      const data = await cvStore.get();
      setContent(data || '');
      setLoading(false);
    };
    loadCv();
  }, []);

  const handleSave = async () => {
    await cvStore.save(content);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = async () => {
    if (window.confirm('Reset CV ke default?')) {
      const def = await cvStore.loadDefault();
      setContent(def);
      await cvStore.save(def);
    }
  };

  if (loading) return <div className="text-white/40 text-center py-16">Loading CV from database...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">📄 CV Editor</h2>
        <div className="flex gap-2">
          <button onClick={handleReset} className="px-4 py-2 rounded-xl bg-white/[0.06] text-white/60 hover:bg-amber-500/20 hover:text-amber-400 transition-all text-sm">🔄 Reset</button>
          <button onClick={handleSave} className={`px-5 py-2 rounded-xl font-semibold text-sm transition-all shadow-lg ${saved ? 'bg-emerald-600 text-white' : 'bg-gradient-to-r from-violet-600 to-cyan-600 text-white shadow-violet-500/25'}`}>{saved ? '✅ Saved to DB!' : '💾 Save CV'}</button>
        </div>
      </div>
      <div className="bg-white/[0.03] backdrop-blur-sm rounded-2xl border border-white/[0.06] p-1">
        <textarea value={content} onChange={(e) => setContent(e.target.value)} className="w-full h-[calc(100vh-240px)] min-h-[500px] px-6 py-5 bg-transparent text-white/90 focus:outline-none resize-none font-mono text-sm leading-relaxed" placeholder="Markdown CV..." />
      </div>
      <p className="text-xs text-white/30 text-center">Data tersimpan di MySQL database — sync dengan /admin</p>
    </div>
  );
};

// ─── ABOUT ME EDITOR TAB ────────────────────────────
const AboutTab = () => {
  const [form, setForm] = useState({
    name: '',
    title: '',
    bio: '',
    skills: [],
    social: {},
    experience: [],
    education: [],
    details: {},
    portfolio_links: [],
    achievements: [],
    section_order: [],
    custom_skills: [],
    contact_menu_target: 'section'
  });
  const [activeSubTab, setActiveSubTab] = useState('general');
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  // New item inputs
  const [skillInput, setSkillInput] = useState('');
  const [newExp, setNewExp] = useState({ role: '', company: '', period: '', location: '', detailsText: '' });
  
  const [newEdu, setNewEdu] = useState({ degree: '', major: '', period: '', school: '' });

  const [newAchievement, setNewAchievement] = useState('');
  const [newLink, setNewLink] = useState({ label: '', url: '' });

  // Custom skills builder
  const [newCatName, setNewCatName] = useState('');
  const [newBadge, setNewBadge] = useState({ name: '', text: '', bg: '#7c3aed', logo: '' });
  const [selectedCatIdx, setSelectedCatIdx] = useState(null);

  // Drag and drop state
  const [draggedIndex, setDraggedIndex] = useState(null);

  useEffect(() => {
    const load = async () => {
      const data = await aboutStore.get();
      setForm({
        name: data.name || '',
        title: data.title || '',
        bio: data.bio || '',
        skills: data.skills || [],
        social: data.social || {},
        experience: data.experience || [],
        education: data.education || [],
        details: data.details || {},
        portfolio_links: data.portfolio_links || [],
        achievements: data.achievements || [],
        section_order: data.section_order || ['profile', 'experience', 'education', 'skills', 'portfolio', 'details', 'achievements'],
        custom_skills: data.custom_skills || [],
        contact_menu_target: data.contact_menu_target || 'section'
      });
      setLoading(false);
    };
    load();
  }, []);

  const handleSave = async () => {
    await aboutStore.save(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLoadLinkedIn = () => {
    if (window.confirm('Muat data profil lengkap dari CV / LinkedIn (10 Pengalaman, IPB, Skills Badges, Kontak, dsb)?')) {
      const preset = aboutStore.getLinkedInPreset();
      setForm(preset);
      alert('Data LinkedIn berhasil dimuat ke editor! Jangan lupa klik "Save Changes" untuk menyimpan ke database.');
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !form.skills.includes(skillInput.trim())) {
      setForm({ ...form, skills: [...form.skills, skillInput.trim()] });
      setSkillInput('');
    }
  };

  // Experiences handlers
  const handleAddExp = () => {
    if (!newExp.role || !newExp.company) return alert('Role & Company are required');
    const details = newExp.detailsText.split('\n').map(d => d.trim()).filter(Boolean);
    const item = { role: newExp.role, company: newExp.company, period: newExp.period, location: newExp.location, details };
    setForm({ ...form, experience: [...form.experience, item] });
    setNewExp({ role: '', company: '', period: '', location: '', detailsText: '' });
  };

  const handleDeleteExp = (idx) => {
    setForm({ ...form, experience: form.experience.filter((_, i) => i !== idx) });
  };

  const moveExp = (idx, dir) => {
    const newList = [...form.experience];
    const target = idx + dir;
    if (target < 0 || target >= newList.length) return;
    const temp = newList[idx];
    newList[idx] = newList[target];
    newList[target] = temp;
    setForm({ ...form, experience: newList });
  };

  // Education handlers
  const handleAddEdu = () => {
    if (!newEdu.degree || !newEdu.school) return alert('Degree & School are required');
    setForm({ ...form, education: [...form.education, { ...newEdu }] });
    setNewEdu({ degree: '', major: '', period: '', school: '' });
  };

  const handleDeleteEdu = (idx) => {
    setForm({ ...form, education: form.education.filter((_, i) => i !== idx) });
  };

  const moveEdu = (idx, dir) => {
    const newList = [...form.education];
    const target = idx + dir;
    if (target < 0 || target >= newList.length) return;
    const temp = newList[idx];
    newList[idx] = newList[target];
    newList[target] = temp;
    setForm({ ...form, education: newList });
  };

  // Custom Skills Categories & Badges handlers
  const handleAddCat = () => {
    if (!newCatName.trim()) return;
    setForm({ ...form, custom_skills: [...form.custom_skills, { category: newCatName.trim(), items: [] }] });
    setNewCatName('');
  };

  const handleDeleteCat = (catIdx) => {
    setForm({ ...form, custom_skills: form.custom_skills.filter((_, i) => i !== catIdx) });
    if (selectedCatIdx === catIdx) setSelectedCatIdx(null);
  };

  const handleAddBadge = () => {
    if (selectedCatIdx === null) return alert('Pilih Kategori terlebih dahulu');
    if (!newBadge.name.trim() || !newBadge.text.trim()) return alert('Badge Name & Text/Initials are required');
    const updated = [...form.custom_skills];
    updated[selectedCatIdx].items.push({ ...newBadge });
    setForm({ ...form, custom_skills: updated });
    setNewBadge({ name: '', text: '', bg: '#7c3aed', logo: '' });
  };

  const handleDeleteBadge = (catIdx, badgeIdx) => {
    const updated = [...form.custom_skills];
    updated[catIdx].items = updated[catIdx].items.filter((_, i) => i !== badgeIdx);
    setForm({ ...form, custom_skills: updated });
  };

  // Portfolio Links handlers
  const handleAddLink = () => {
    if (!newLink.label || !newLink.url) return alert('Label & URL are required');
    setForm({ ...form, portfolio_links: [...form.portfolio_links, { ...newLink }] });
    setNewLink({ label: '', url: '' });
  };

  const handleDeleteLink = (idx) => {
    setForm({ ...form, portfolio_links: form.portfolio_links.filter((_, i) => i !== idx) });
  };

  // Achievements handlers
  const handleAddAch = () => {
    if (!newAchievement.trim()) return;
    setForm({ ...form, achievements: [...form.achievements, newAchievement.trim()] });
    setNewAchievement('');
  };

  const handleDeleteAch = (idx) => {
    setForm({ ...form, achievements: form.achievements.filter((_, i) => i !== idx) });
  };

  // Drag and drop section reorder handlers
  const handleDragStart = (idx) => {
    setDraggedIndex(idx);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (idx) => {
    if (draggedIndex === null) return;
    const newList = [...form.section_order];
    const draggedItem = newList[draggedIndex];
    newList.splice(draggedIndex, 1);
    newList.splice(idx, 0, draggedItem);
    setForm({ ...form, section_order: newList });
    setDraggedIndex(null);
  };

  const moveSection = (idx, dir) => {
    const newList = [...form.section_order];
    const target = idx + dir;
    if (target < 0 || target >= newList.length) return;
    const temp = newList[idx];
    newList[idx] = newList[target];
    newList[target] = temp;
    setForm({ ...form, section_order: newList });
  };

  if (loading) return <div className="text-white/40 text-center py-16">Loading about data...</div>;

  const subTabs = [
    { id: 'general', label: 'General / Bio', icon: '👤' },
    { id: 'reorder', label: 'Layout Reorder', icon: '↕️' },
    { id: 'experience', label: 'Experience', icon: '💼' },
    { id: 'education', label: 'Education', icon: '🎓' },
    { id: 'skills', label: 'Skills Badges', icon: '🎨' },
    { id: 'links', label: 'Portfolio Links', icon: '🔗' },
    { id: 'details', label: 'Personal Details', icon: '📝' },
    { id: 'achievements', label: 'Achievements', icon: '🏆' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">👤 About Me & CV Layout Editor</h2>
          <p className="text-xs text-white/40">Customize order, text, logos, badges, and behavior of /about page</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a href="/about" target="_blank" rel="noopener noreferrer" className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white text-xs font-semibold">
            👁️ Preview /about
          </a>
          <button onClick={handleLoadLinkedIn} className="px-4 py-2 rounded-xl bg-blue-600/30 border border-blue-500/40 text-blue-300 hover:bg-blue-600/50 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md">
            <span>📥</span> Load LinkedIn Preset
          </button>
          <button onClick={handleSave} className={`px-5 py-2 rounded-xl font-semibold text-xs sm:text-sm transition-all shadow-lg shrink-0 ${saved ? 'bg-emerald-600 text-white' : 'bg-gradient-to-r from-violet-600 to-cyan-600 text-white shadow-violet-500/25'}`}>
            {saved ? '✅ Saved successfully!' : '💾 Save Changes'}
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sub tabs navigation */}
        <div className="w-full lg:w-60 shrink-0 flex flex-wrap lg:flex-col gap-1 bg-white/[0.02] border border-white/[0.04] p-2 rounded-2xl">
          {subTabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`flex-1 lg:flex-initial flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-medium transition-all text-left ${activeSubTab === tab.id ? 'bg-white/5 text-white border border-white/10' : 'text-white/40 hover:text-white/70 hover:bg-white/[0.02]'}`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Sub tab content pane */}
        <div className="flex-1 bg-white/[0.02] border border-white/[0.04] p-6 rounded-3xl space-y-6">
          
          {/* GENERAL & BIO */}
          {activeSubTab === 'general' && (
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-white">General Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Full Name</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50 transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Title</label>
                  <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50 transition-all" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Bio Paragraph</label>
                <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={5} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50 transition-all resize-none leading-relaxed" />
              </div>

              <div className="border-t border-white/5 pt-5">
                <label className="block text-sm font-semibold text-white mb-2">Navbar Contact Link Redirection</label>
                <p className="text-xs text-white/40 mb-3">Tentukan kemana tombol "Contact" di menu utama akan diarahkan</p>
                <select 
                  value={form.contact_menu_target} 
                  onChange={(e) => setForm({ ...form, contact_menu_target: e.target.value })} 
                  className="w-full md:w-80 px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50 transition-all"
                >
                  <option value="section" className="bg-[#0a0a1a]">Section di Bawah Halaman Utama (/#contact)</option>
                  <option value="page" className="bg-[#0a0a1a]">Halaman Terpisah (/contact)</option>
                </select>
              </div>

              <div className="border-t border-white/5 pt-5">
                <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Interests & Hobbies <span className="text-white/20">(Pilihan emoji ditambahkan otomatis)</span></label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {form.skills.map((interest) => (
                    <span key={interest} className="px-3 py-1.5 rounded-lg bg-violet-500/10 text-violet-400 text-sm flex items-center gap-2 border border-violet-500/20">
                      {interest}
                      <button onClick={() => setForm({ ...form, skills: form.skills.filter(s => s !== interest) })} className="text-violet-300 hover:text-red-400 transition-colors">×</button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input 
                    value={skillInput} 
                    onChange={(e) => setSkillInput(e.target.value)} 
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())} 
                    className="flex-1 px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-violet-500/50 transition-all text-sm" 
                    placeholder="Contoh: Gaming, Traveling, Film Making..." 
                  />
                  <button onClick={addSkill} className="px-4 py-2.5 rounded-xl bg-violet-500/20 text-violet-400 hover:bg-violet-500/30 transition-all text-sm font-semibold">+ Add</button>
                </div>
              </div>
            </div>
          )}

          {/* LAYOUT REORDER */}
          {activeSubTab === 'reorder' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Drag & Drop Section Layout</h3>
              <p className="text-xs text-white/40">Tarik dan susun urutan section halaman `/about` di bawah ini, atau gunakan tombol panah</p>
              
              <div className="space-y-2">
                {form.section_order.map((section, idx) => {
                  const sectionLabels = {
                    profile: '👤 Profile & Bio',
                    experience: '💼 Work Experience',
                    skills: '🎨 Skills & Tools Badges',
                    education: '🎓 Education History',
                    portfolio: '🔗 Portfolio Social Anchors',
                    details: '📝 Personal Contact Details',
                    achievements: '🏆 Trophy Achievements'
                  };
                  return (
                    <div
                      key={section}
                      draggable
                      onDragStart={() => handleDragStart(idx)}
                      onDragOver={handleDragOver}
                      onDrop={() => handleDrop(idx)}
                      className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/[0.06] rounded-xl hover:border-violet-500/40 hover:bg-white/[0.04] transition-all cursor-move group"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-white/30 group-hover:text-white/60 transition-colors">⠿</span>
                        <span className="text-sm font-medium text-white">{sectionLabels[section] || section}</span>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => moveSection(idx, -1)} disabled={idx === 0} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 disabled:opacity-20">▲</button>
                        <button onClick={() => moveSection(idx, 1)} disabled={idx === form.section_order.length - 1} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 disabled:opacity-20">▼</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* EXPERIENCE */}
          {activeSubTab === 'experience' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white">Work Experience Manager</h3>
              
              <div className="space-y-3">
                {form.experience.map((exp, idx) => (
                  <div key={idx} className="p-4 bg-white/[0.02] border border-white/[0.04] rounded-xl flex items-start justify-between gap-4">
                    <div className="space-y-1 bg-transparent">
                      <h4 className="font-bold text-white">{exp.role}</h4>
                      <p className="text-xs text-white/60">
                        {exp.company} • {exp.period}
                        {exp.location && <span className="text-violet-400 ml-1">• 📍 {exp.location}</span>}
                      </p>
                      <ul className="text-xs text-white/40 pl-4 list-disc mt-2">
                        {exp.details.map((d, i) => <li key={i}>{d}</li>)}
                      </ul>
                    </div>
                    <div className="flex flex-col gap-1 shrink-0 bg-transparent">
                      <button onClick={() => handleDeleteExp(idx)} className="p-1.5 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 text-xs">🗑️</button>
                      <button onClick={() => moveExp(idx, -1)} disabled={idx === 0} className="p-1 bg-white/5 text-white/40 disabled:opacity-20 text-xs rounded">▲</button>
                      <button onClick={() => moveExp(idx, 1)} disabled={idx === form.experience.length - 1} className="p-1 bg-white/5 text-white/40 disabled:opacity-20 text-xs rounded">▼</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white/[0.02] p-4 rounded-xl border border-white/[0.06] space-y-4">
                <h4 className="text-sm font-semibold text-white">➕ Add Experience</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input placeholder="Job Role / Title (contoh: Business Development Manager)..." value={newExp.role} onChange={(e) => setNewExp({ ...newExp, role: e.target.value })} className="px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white" />
                  <input placeholder="Company (contoh: Hots Trading)..." value={newExp.company} onChange={(e) => setNewExp({ ...newExp, company: e.target.value })} className="px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input placeholder="Period (contoh: January 2026 - Present)..." value={newExp.period} onChange={(e) => setNewExp({ ...newExp, period: e.target.value })} className="px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white" />
                  <input placeholder="Location (contoh: Kelurahan Penjaringan / Bogor)..." value={newExp.location} onChange={(e) => setNewExp({ ...newExp, location: e.target.value })} className="px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white" />
                </div>
                <textarea rows={3} placeholder="Job description / details (Satu poin per baris)..." value={newExp.detailsText} onChange={(e) => setNewExp({ ...newExp, detailsText: e.target.value })} className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white resize-none" />
                <button onClick={handleAddExp} className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-500 font-semibold text-xs">+ Add Experience</button>
              </div>
            </div>
          )}

          {/* EDUCATION */}
          {activeSubTab === 'education' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white">Education History Manager</h3>
              
              <div className="space-y-3">
                {form.education.map((edu, idx) => (
                  <div key={idx} className="p-4 bg-white/[0.02] border border-white/[0.04] rounded-xl flex items-start justify-between gap-4">
                    <div>
                      <h4 className="font-bold text-white">{edu.degree}</h4>
                      <p className="text-xs text-white/60">{edu.school} • {edu.period}</p>
                      {edu.major && <p className="text-xs text-white/40 mt-1">Major: {edu.major}</p>}
                    </div>
                    <div className="flex flex-col gap-1 shrink-0 bg-transparent">
                      <button onClick={() => handleDeleteEdu(idx)} className="p-1.5 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 text-xs">🗑️</button>
                      <button onClick={() => moveEdu(idx, -1)} disabled={idx === 0} className="p-1 bg-white/5 text-white/40 disabled:opacity-20 text-xs rounded">▲</button>
                      <button onClick={() => moveEdu(idx, 1)} disabled={idx === form.education.length - 1} className="p-1 bg-white/5 text-white/40 disabled:opacity-20 text-xs rounded">▼</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white/[0.02] p-4 rounded-xl border border-white/[0.06] space-y-4">
                <h4 className="text-sm font-semibold text-white">➕ Add Education Entry</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input placeholder="Degree (e.g. Bachelor Degree)..." value={newEdu.degree} onChange={(e) => setNewEdu({ ...newEdu, degree: e.target.value })} className="px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white" />
                  <input placeholder="School / University..." value={newEdu.school} onChange={(e) => setNewEdu({ ...newEdu, school: e.target.value })} className="px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input placeholder="Major / Specialization..." value={newEdu.major} onChange={(e) => setNewEdu({ ...newEdu, major: e.target.value })} className="px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white" />
                  <input placeholder="Period (e.g. 2019 - 2024)..." value={newEdu.period} onChange={(e) => setNewEdu({ ...newEdu, period: e.target.value })} className="px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white" />
                </div>
                <button onClick={handleAddEdu} className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-500 font-semibold text-xs">+ Add Education</button>
              </div>
            </div>
          )}

          {/* SKILLS BADGES */}
          {activeSubTab === 'skills' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Skills Categories & Badges</h3>
              </div>

              {/* Add category form */}
              <div className="flex gap-2">
                <input placeholder="Kategori baru (contoh: Design Tools)..." value={newCatName} onChange={(e) => setNewCatName(e.target.value)} className="flex-1 px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white" />
                <button onClick={handleAddCat} className="px-4 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-semibold">+ Tambah Kategori</button>
              </div>

              <div className="space-y-4 mt-4">
                {form.custom_skills.map((cat, catIdx) => (
                  <div key={catIdx} className="p-4 bg-white/[0.01] border border-white/[0.06] rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-violet-400">{cat.category}</span>
                      <div className="flex gap-2 bg-transparent">
                        <button onClick={() => setSelectedCatIdx(catIdx)} className={`px-3 py-1 rounded-lg text-xs font-bold ${selectedCatIdx === catIdx ? 'bg-violet-600 text-white' : 'bg-white/5 text-white/50 hover:bg-white/10'}`}>
                          {selectedCatIdx === catIdx ? '✓ Selected' : '⚙️ Add badges here'}
                        </button>
                        <button onClick={() => handleDeleteCat(catIdx)} className="p-1 bg-red-500/10 text-red-500 hover:bg-red-500/20 text-xs rounded-lg">🗑️ Delete Cat</button>
                      </div>
                    </div>

                    {/* Badge container */}
                    <div className="flex flex-wrap gap-2">
                      {cat.items.map((badge, bIdx) => (
                        <span key={bIdx} style={{ backgroundColor: badge.bg }} className="px-3 py-1.5 rounded-lg text-xs text-white font-bold flex items-center gap-2 shadow shadow-black/25">
                          {badge.logo && <span className="inline-block">{badge.logo}</span>}
                          <span>{badge.text}</span>
                          <span className="text-white/40 text-[10px]">({badge.name})</span>
                          <button onClick={() => handleDeleteBadge(catIdx, bIdx)} className="text-white/40 hover:text-white transition-colors ml-1 font-bold">×</button>
                        </span>
                      ))}
                      {cat.items.length === 0 && <p className="text-xs text-white/20 italic">Belum ada badge di kategori ini</p>}
                    </div>
                  </div>
                ))}
              </div>

              {selectedCatIdx !== null && (
                <div className="bg-white/[0.02] p-5 rounded-2xl border border-violet-500/20 space-y-4">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <h4 className="text-sm font-semibold text-white">✨ Add Badge to: <span className="text-violet-400">{form.custom_skills[selectedCatIdx]?.category}</span></h4>
                    <button onClick={() => setSelectedCatIdx(null)} className="text-xs text-white/40 hover:text-white">Close</button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-white/40 mb-1">Full Name (Tooltip)</label>
                      <input placeholder="Photoshop, Illustrator, Facebook..." value={newBadge.name} onChange={(e) => setNewBadge({ ...newBadge, name: e.target.value })} className="w-full px-3 py-2 bg-white/[0.04] border border-white/[0.08] rounded-xl text-xs text-white" />
                    </div>
                    <div>
                      <label className="block text-xs text-white/40 mb-1">Badge Text / Initials</label>
                      <input placeholder="Ai, Ps, fb, ig, dll..." value={newBadge.text} onChange={(e) => setNewBadge({ ...newBadge, text: e.target.value })} className="w-full px-3 py-2 bg-white/[0.04] border border-white/[0.08] rounded-xl text-xs text-white" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-white/40 mb-1">Background Color</label>
                      <div className="flex gap-2 items-center">
                        <input type="color" value={newBadge.bg} onChange={(e) => setNewBadge({ ...newBadge, bg: e.target.value })} className="w-10 h-10 rounded border-0 bg-transparent cursor-pointer" />
                        <input value={newBadge.bg} onChange={(e) => setNewBadge({ ...newBadge, bg: e.target.value })} className="flex-1 px-3 py-2 bg-white/[0.04] border border-white/[0.08] rounded-xl text-xs text-white font-mono" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-white/40 mb-1">Logo or Emoji (Optional)</label>
                      <input placeholder="Contoh: 🎨 atau https://..." value={newBadge.logo} onChange={(e) => setNewBadge({ ...newBadge, logo: e.target.value })} className="w-full px-3 py-2 bg-white/[0.04] border border-white/[0.08] rounded-xl text-xs text-white" />
                    </div>
                  </div>

                  <button onClick={handleAddBadge} className="w-full py-2 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl text-xs">+ Add Badge</button>
                </div>
              )}
            </div>
          )}

          {/* PORTFOLIO LINKS */}
          {activeSubTab === 'links' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white">Portfolio Social Anchors</h3>
              
              <div className="space-y-2">
                {form.portfolio_links.map((link, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/[0.04] rounded-xl">
                    <div>
                      <span className="text-sm font-bold text-white">{link.label}</span>
                      <span className="text-xs text-white/40 ml-3">{link.url}</span>
                    </div>
                    <button onClick={() => handleDeleteLink(idx)} className="p-1 bg-red-500/10 text-red-500 hover:bg-red-500/20 text-xs rounded-lg">🗑️</button>
                  </div>
                ))}
              </div>

              <div className="bg-white/[0.02] p-4 rounded-xl border border-white/[0.06] space-y-4">
                <h4 className="text-sm font-semibold text-white">➕ Add Link</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input placeholder="Label (LinkedIn, Instagram, dll)..." value={newLink.label} onChange={(e) => setNewLink({ ...newLink, label: e.target.value })} className="px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white" />
                  <input placeholder="URL (https://...)..." value={newLink.url} onChange={(e) => setNewLink({ ...newLink, url: e.target.value })} className="px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white" />
                </div>
                <button onClick={handleAddLink} className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-500 font-semibold text-xs">+ Add Link</button>
              </div>
            </div>
          )}

          {/* PERSONAL DETAILS */}
          {activeSubTab === 'details' && (
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-white">Personal Contact Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Age</label>
                  <input value={form.details?.age || ''} onChange={(e) => setForm({ ...form, details: { ...form.details, age: e.target.value } })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50 transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Website</label>
                  <input value={form.details?.website || ''} onChange={(e) => setForm({ ...form, details: { ...form.details, website: e.target.value } })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50 transition-all" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Primary Email (me@domain.id)</label>
                  <input value={form.details?.email1 || ''} onChange={(e) => setForm({ ...form, details: { ...form.details, email1: e.target.value } })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50 transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Secondary Email (gmail)</label>
                  <input value={form.details?.email2 || ''} onChange={(e) => setForm({ ...form, details: { ...form.details, email2: e.target.value } })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50 transition-all" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Phone / WhatsApp</label>
                  <input value={form.details?.phone || ''} onChange={(e) => setForm({ ...form, details: { ...form.details, phone: e.target.value } })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50 transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Location / Country</label>
                  <input value={form.details?.location || ''} onChange={(e) => setForm({ ...form, details: { ...form.details, location: e.target.value } })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/50 transition-all" />
                </div>
              </div>
            </div>
          )}

          {/* ACHIEVEMENTS */}
          {activeSubTab === 'achievements' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white">Achievements & Awards</h3>
              
              <div className="space-y-2">
                {form.achievements.map((ach, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/[0.04] rounded-xl">
                    <span className="text-sm text-white/80 flex items-center gap-2">🏆 {ach}</span>
                    <button onClick={() => handleDeleteAch(idx)} className="p-1 bg-red-500/10 text-red-500 hover:bg-red-500/20 text-xs rounded-lg">🗑️</button>
                  </div>
                ))}
              </div>

              <div className="bg-white/[0.02] p-4 rounded-xl border border-white/[0.06] space-y-4">
                <h4 className="text-sm font-semibold text-white">➕ Add Achievement</h4>
                <div className="flex gap-2">
                  <input placeholder="Contoh: Grew Instagram followers from 500 to 8,000..." value={newAchievement} onChange={(e) => setNewAchievement(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddAch())} className="flex-1 px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white" />
                  <button onClick={handleAddAch} className="px-4 py-2.5 bg-violet-600 text-white rounded-xl text-xs font-semibold">+ Add</button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

// ─── TRAFFIC TAB ────────────────────────────────────
const TrafficTab = ({ stats }) => {
  const maxDaily = Math.max(...stats.dailyViews.map(d => d.views), 1);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">📈 Traffic Analytics</h2>
        <button onClick={async () => { if (window.confirm('Clear all traffic?')) { await trafficStore.clear(); window.location.reload(); } }} className="px-4 py-2 rounded-xl bg-white/[0.06] text-white/60 hover:bg-red-500/20 hover:text-red-400 transition-all text-sm">🗑️ Clear</button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[{ label: 'Today', value: stats.todayViews, color: 'text-cyan-400' }, { label: 'This Week', value: stats.weekViews, color: 'text-violet-400' }, { label: 'This Month', value: stats.monthViews, color: 'text-amber-400' }, { label: 'All Time', value: stats.totalViews, color: 'text-emerald-400' }].map((s, i) => (
          <div key={i} className="bg-white/[0.03] backdrop-blur-sm rounded-2xl border border-white/[0.06] p-5 text-center"><p className={`text-3xl font-bold ${s.color}`}>{s.value}</p><p className="text-sm text-white/40 mt-1">{s.label}</p></div>
        ))}
      </div>
      <div className="bg-white/[0.03] backdrop-blur-sm rounded-2xl border border-white/[0.06] p-6">
        <h3 className="text-lg font-semibold text-white mb-4">📊 Daily Views (Last 30 Days)</h3>
        {stats.dailyViews.length > 0 ? (
          <div className="flex items-end gap-1 h-40 overflow-x-auto pb-2">
            {stats.dailyViews.map((day, i) => (
              <div key={i} className="flex flex-col items-center min-w-[24px] group relative">
                <div className="w-5 bg-gradient-to-t from-violet-600 to-cyan-500 rounded-t-md transition-all hover:from-violet-500 hover:to-cyan-400 cursor-pointer" style={{ height: `${(day.views / maxDaily) * 120}px`, minHeight: '4px' }} />
                <span className="text-[9px] text-white/30 mt-1 rotate-[-45deg] origin-top-left whitespace-nowrap">{day.date.slice(5)}</span>
                <div className="absolute bottom-full mb-2 px-2 py-1 bg-white/10 backdrop-blur-md rounded-lg text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">{day.date}: {day.views} views</div>
              </div>
            ))}
          </div>
        ) : <p className="text-white/30 text-sm text-center py-8">Traffic dari website utama akan terekam di sini secara otomatis</p>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white/[0.03] backdrop-blur-sm rounded-2xl border border-white/[0.06] p-6">
          <h3 className="text-lg font-semibold text-white mb-4">🔝 Top Pages</h3>
          {stats.pageViews.slice(0, 10).map((pv, i) => (
            <div key={i} className="flex items-center gap-3 mb-2"><span className="text-xs text-white/30 w-5 text-right">{i + 1}.</span><div className="flex-1 min-w-0"><div className="flex items-center justify-between mb-1"><span className="text-sm text-white/70 truncate">{pv.page}</span><span className="text-sm text-white font-medium ml-2">{pv.views}</span></div><div className="h-1 bg-white/[0.04] rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full" style={{ width: `${(pv.views / (stats.pageViews[0]?.views || 1)) * 100}%` }} /></div></div></div>
          ))}
          {stats.pageViews.length === 0 && <p className="text-white/30 text-sm">No data yet</p>}
        </div>
        <div className="bg-white/[0.03] backdrop-blur-sm rounded-2xl border border-white/[0.06] p-6">
          <h3 className="text-lg font-semibold text-white mb-4">🌐 Traffic Sources</h3>
          {stats.referrers.slice(0, 10).map((ref, i) => (
            <div key={i} className="flex items-center gap-3 mb-2"><span className="text-xs text-white/30 w-5 text-right">{i + 1}.</span><div className="flex-1 min-w-0"><div className="flex items-center justify-between mb-1"><span className="text-sm text-white/70 truncate">{ref.source}</span><span className="text-sm text-white font-medium ml-2">{ref.views}</span></div><div className="h-1 bg-white/[0.04] rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full" style={{ width: `${(ref.views / (stats.referrers[0]?.views || 1)) * 100}%` }} /></div></div></div>
          ))}
          {stats.referrers.length === 0 && <p className="text-white/30 text-sm">No data yet</p>}
        </div>
      </div>
      <div className="bg-white/[0.03] backdrop-blur-sm rounded-2xl border border-white/[0.06] p-6">
        <h3 className="text-lg font-semibold text-white mb-4">📱 Device Breakdown</h3>
        <div className="grid grid-cols-3 gap-4">
          {[{ label: 'Desktop', value: stats.devices.desktop, icon: '🖥️', color: 'from-violet-500 to-purple-500' }, { label: 'Mobile', value: stats.devices.mobile, icon: '📱', color: 'from-cyan-500 to-blue-500' }, { label: 'Tablet', value: stats.devices.tablet, icon: '📟', color: 'from-amber-500 to-orange-500' }].map((d, i) => {
            const total = stats.devices.desktop + stats.devices.mobile + stats.devices.tablet || 1;
            const pct = Math.round((d.value / total) * 100);
            return (<div key={i} className="text-center"><p className="text-3xl mb-2">{d.icon}</p><p className="text-2xl font-bold text-white">{pct}%</p><p className="text-sm text-white/40">{d.label}</p><p className="text-xs text-white/20">{d.value} visits</p><div className="mt-2 h-1.5 bg-white/[0.04] rounded-full overflow-hidden"><div className={`h-full bg-gradient-to-r ${d.color} rounded-full`} style={{ width: `${pct}%` }} /></div></div>);
          })}
        </div>
      </div>
    </div>
  );
};

const CP_CATEGORIES = [
  { id: 'appearance', label: 'Appearance and Themes', desc: 'Site name, hero text, theme mode, logo & portraits', icon: '/icons/xp/Appearance.png', type: 'settings' },
  { id: 'widgets', label: 'Desktop & Hero Widgets', desc: 'Edit 4 shortcuts, System dialog & Now Playing card', icon: '/icons/xp/Desktop.png', type: 'settings' },
  { id: 'categories', label: 'Categories Manager', desc: 'Add, rename, reorder & toggle Portfolio & Blog categories', icon: '/icons/xp/Folder View.png', type: 'settings' },
  { id: 'icons', label: 'Panel & Window Icons', desc: 'Swap Windows XP icons for every panel & window', icon: '/icons/xp/Folder Options.png', type: 'settings' },
  { id: 'portfolio', label: 'Portfolio Projects', desc: 'Add, edit, feature & upload project images', icon: '/icons/xp/Briefcase.png', type: 'legacy' },
  { id: 'blogs', label: 'Blog & Word Documents', desc: 'Rich HTML / Source / Live Preview editor for articles', icon: '/icons/xp/My Documents.png', type: 'legacy' },
  { id: 'media', label: 'Media & File Manager', desc: 'Manage WebP images & videos (upload, filter & copy URL)', icon: '/icons/xp/My Pictures.png', type: 'legacy' },
  { id: 'about', label: 'User Accounts & Profile', desc: 'Edit bio, work experience, education & skills', icon: '/icons/xp/User Accounts.png', type: 'legacy' },
  { id: 'cv', label: 'CV Markdown Document', desc: 'Edit downloadable/printable CV markdown', icon: '/icons/xp/Notepad.png', type: 'legacy' },
  { id: 'messages', label: 'Mail & Contact Inbox', desc: 'Read & manage incoming contact messages', icon: '/icons/xp/OE Create Mail.png', type: 'legacy' },
  { id: 'traffic', label: 'Performance and Traffic', desc: 'Windows Task Manager: IP log, devices & graphs', icon: '/icons/xp/Performance.png', type: 'taskmanager' },
  { id: 'welcome', label: 'Sounds & Welcome Screen', desc: 'Toggle XP Welcome Gate & startup sound', icon: '/icons/xp/Audio Devices.png', type: 'settings' },
  { id: 'seo', label: 'SEO, GEO & Network', desc: 'Canonical URL, meta tags, social & llms.txt', icon: '/icons/xp/Network and Internet.png', type: 'settings' },
  { id: 'security', label: 'Security Center', desc: 'Change admin email/password & verify Neon DB', icon: '/icons/xp/Security Center.png', type: 'settings' },
  { id: 'dashboard', label: 'System Overview', desc: 'Quick summary of posts, views & inbox', icon: '/icons/xp/System Properties.png', type: 'legacy' },
];

// ─── MAIN ADMIN PANEL (WINDOWS XP CONTROL PANEL) ────
const AdminPanel = () => {
  const { settings } = useSiteSettings();
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [viewMode, setViewMode] = useState('category'); // 'category' | 'classic'
  const [searchQuery, setSearchQuery] = useState('');
  const [cpMinimized, setCpMinimized] = useState(false);
  const [tmOpen, setTmOpen] = useState(false);
  const [tmMinimized, setTmMinimized] = useState(false);
  const [editorPopup, setEditorPopup] = useState(null);
  const [startOpen, setStartOpen] = useState(false);
  const [clock, setClock] = useState('');
  const [blogs, setBlogs] = useState([]);
  const [projects, setProjects] = useState([]);
  const [messages, setMessages] = useState([]);
  const [stats, setStats] = useState({ totalViews: 0, todayViews: 0, weekViews: 0, monthViews: 0, pageViews: [], dailyViews: [], referrers: [], devices: { desktop: 0, mobile: 0, tablet: 0 }, recentVisits: [] });

  useEffect(() => {
    const updateClock = () => {
      setClock(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  const openCategory = (id) => {
    if (id === 'traffic') {
      setTmOpen(true);
      setTmMinimized(false);
      return;
    }
    setCpMinimized(false);
    setActiveTab(id);
  };

  useEffect(() => {
    const check = async () => {
      const isAuth = await adminAuth.isAuthenticated();
      setAuthed(isAuth);
      setChecking(false);
    };
    check();
  }, []);

  const refreshData = useCallback(async () => {
    const [blogsData, statsData, projectsData, messagesData] = await Promise.all([
      blogStore.getAll(),
      trafficStore.getStats(),
      portfolioStore.getAll(true),
      messageStore.getList(),
    ]);
    setBlogs(blogsData);
    setStats(statsData);
    setProjects(projectsData);
    setMessages(messagesData);
  }, []);

  useEffect(() => {
    if (authed) {
      Promise.resolve().then(() => refreshData());
    }
  }, [authed, refreshData]);

  const handleExportConfig = () => {
    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template.config.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#476BCE] flex items-center justify-center text-white font-mono text-sm">
        Loading Control Panel...
      </div>
    );
  }

  if (!authed) return <LoginScreen onLogin={() => setAuthed(true)} />;

  const session = adminAuth.getSession();
  const activeMeta = CP_CATEGORIES.find((c) => c.id === activeTab);
  const filteredCategories = CP_CATEGORIES.filter(
    (c) =>
      c.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen p-2 sm:p-5 pb-16 bg-[#476BCE] dark:bg-[#0D1B35]">
      {!cpMinimized && (
        <div className="max-w-7xl mx-auto xp-window overflow-hidden flex flex-col min-h-[calc(100vh-92px)]">
        {/* Luna Blue Titlebar */}
        <div className="xp-titlebar px-3 py-2 flex items-center justify-between gap-2 select-none">
          <div className="flex items-center gap-2 min-w-0">
            <img src="/icons/xp/Control Panel.png" alt="" className="w-4 h-4 sm:w-5 sm:h-5 object-contain shrink-0" />
            <span className="font-display font-bold text-xs sm:text-sm text-white truncate">
              Control Panel - {settings?.branding?.siteName || 'MyPortfolio_OS'} CMS
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              title="Control Panel Home"
              className="w-[22px] h-[22px] rounded-[4px] overflow-hidden hover:brightness-110"
            >
              <img src="/icons/controls/win-help.png" alt="Help" className="w-full h-full object-contain" />
            </button>
            <button
              type="button"
              onClick={() => setCpMinimized(true)}
              title="Minimize Control Panel to Taskbar"
              aria-label="Minimize Control Panel"
              className="w-[22px] h-[22px] rounded-[4px] overflow-hidden hover:brightness-110"
            >
              <img src="/icons/controls/win-minimize.png" alt="Minimize" className="w-full h-full object-contain" />
            </button>
            <button
              type="button"
              onClick={async () => {
                await adminAuth.logout();
                setAuthed(false);
              }}
              title="Log Off"
              className="w-[22px] h-[22px] rounded-[4px] overflow-hidden hover:brightness-110"
            >
              <img src="/icons/controls/win-close.png" alt="Log Off" className="w-full h-full object-contain" />
            </button>
          </div>
        </div>

        {/* Classic Menu Bar */}
        <div className="xp-menubar px-3 py-1 flex items-center justify-between gap-4 text-xs text-ink/85 select-none">
          <div className="flex items-center gap-4 overflow-x-auto">
            <span>File</span>
            <span>Edit</span>
            <span>View</span>
            <span>Favorites</span>
            <span>Tools</span>
            <span>Help</span>
          </div>
          <img src="/images/xp-logo.png" alt="" className="h-4 w-auto object-contain hidden sm:block" />
        </div>

        {/* Explorer Action Toolbar */}
        <div className="xp-menubar px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              disabled={activeTab === 'home'}
              className="aero-btn-secondary min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold disabled:opacity-45"
            >
              <img src="/icons/xp/Back.png" alt="" className="w-4 h-4 object-contain" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode((v) => (v === 'category' ? 'classic' : 'category'))}
              className="aero-btn-secondary min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold"
            >
              <img src="/icons/xp/Folder View.png" alt="" className="w-4 h-4 object-contain" />
              <span>{viewMode === 'category' ? 'Classic View' : 'Category View'}</span>
            </button>

            <div className="flex items-center gap-1.5 bg-surface border border-line rounded px-2.5 py-1">
              <img src="/icons/xp/Search.png" alt="" className="w-3.5 h-3.5 object-contain" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeTab !== 'home') setActiveTab('home');
                }}
                placeholder="Search Control Panel..."
                className="bg-transparent text-xs text-ink focus:outline-none w-36 sm:w-48"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="aero-btn min-h-[34px] inline-flex items-center px-3.5 py-1 text-xs font-bold"
            >
              View Live Site
            </a>
          </div>
        </div>

        {/* Classic Address Bar */}
        <div className="xp-menubar px-3 py-1.5 flex items-center gap-2 text-xs">
          <span className="text-muted font-semibold shrink-0">Address</span>
          <div className="flex-1 flex items-center gap-2 bg-surface border border-line rounded px-2.5 py-1 min-w-0">
            <img
              src={activeMeta?.icon || '/icons/xp/Control Panel.png'}
              alt=""
              className="w-4 h-4 object-contain shrink-0"
            />
            <span className="font-mono text-xs text-ink truncate">
              Control Panel{activeMeta ? ` \\ ${activeMeta.label}` : ''}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="px-3 py-1 rounded bg-[#3E9D22] text-white font-bold text-xs border border-[#256D11]"
          >
            Go
          </button>
        </div>

        {/* Main Split Body: Left Task Pane + Right Periwinkle Canvas (Ref 2) */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
          {/* Left XP Gradient Task Pane */}
          <aside
            className="lg:col-span-3 p-4 space-y-4 border-b lg:border-b-0 lg:border-r border-[#4A68BD]"
            style={{
              background: 'linear-gradient(180deg, #7AA1E6 0%, #6384D6 100%)',
            }}
          >
            {/* Card 1: Control Panel */}
            <div className="rounded-t-md overflow-hidden border border-white/60 shadow">
              <div className="px-3 py-2 bg-gradient-to-r from-[#2159D6] to-[#3B76EA] text-white font-bold text-xs">
                Control Panel
              </div>
              <div className="p-3 bg-[#D6DFF7] text-[#102038] space-y-2 text-xs">
                <button
                  type="button"
                  onClick={() => setViewMode((v) => (v === 'category' ? 'classic' : 'category'))}
                  className="flex items-center gap-2 font-semibold text-[#1844A8] hover:underline text-left w-full"
                >
                  <img src="/icons/xp/Folder Options.png" alt="" className="w-4 h-4 object-contain" />
                  <span>{viewMode === 'category' ? 'Switch to Classic View' : 'Switch to Category View'}</span>
                </button>
                {activeTab !== 'home' && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('home')}
                    className="flex items-center gap-2 font-semibold text-[#1844A8] hover:underline text-left w-full"
                  >
                    <img src="/icons/xp/Back.png" alt="" className="w-4 h-4 object-contain" />
                    <span>Pick a Category (Home)</span>
                  </button>
                )}
              </div>
            </div>

            {/* Card 2: See Also */}
            <div className="rounded-t-md overflow-hidden border border-white/60 shadow">
              <div className="px-3 py-2 bg-gradient-to-r from-[#2159D6] to-[#3B76EA] text-white font-bold text-xs">
                See Also
              </div>
              <div className="p-3 bg-[#D6DFF7] text-[#102038] space-y-2.5 text-xs">
                <a
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 font-semibold text-[#1844A8] hover:underline"
                >
                  <img src="/icons/xp/Desktop.png" alt="" className="w-4 h-4 object-contain" />
                  <span>Preview Live Desktop</span>
                </a>
                <button
                  type="button"
                  onClick={handleExportConfig}
                  className="flex items-center gap-2 font-semibold text-[#1844A8] hover:underline text-left w-full"
                >
                  <img src="/icons/xp/Notepad.png" alt="" className="w-4 h-4 object-contain" />
                  <span>Export template.config.json</span>
                </button>
                <button
                  type="button"
                  onClick={() => settingsStore.runSetup().then(() => refreshData())}
                  className="flex items-center gap-2 font-semibold text-[#1844A8] hover:underline text-left w-full"
                >
                  <img src="/icons/xp/Performance.png" alt="" className="w-4 h-4 object-contain" />
                  <span>Sync Neon Postgres</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await adminAuth.logout();
                    setAuthed(false);
                  }}
                  className="flex items-center gap-2 font-bold text-[#A62116] hover:underline text-left w-full pt-1 border-t border-[#B0C2EB]"
                >
                  <img src="/icons/xp/Key.png" alt="" className="w-4 h-4 object-contain" />
                  <span>Log Off ({session?.email || 'Admin'})</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Right Periwinkle Main Canvas */}
          <main className="lg:col-span-9 p-5 sm:p-8 bg-[#6375D6] dark:bg-[#13223D] overflow-y-auto">
            {activeTab === 'home' ? (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white drop-shadow-sm">
                    {viewMode === 'category' ? 'Pick a category' : 'Control Panel - Classic View'}
                  </h1>
                  <span className="font-mono text-xs text-white/85">
                    {projects.length} projects | {blogs.length} blogs | {messages.length} messages
                  </span>
                </div>

                {viewMode === 'category' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredCategories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => openCategory(cat.id)}
                        className="group text-left p-3.5 rounded-lg hover:bg-white/15 border border-transparent hover:border-white/30 transition-all flex items-start gap-3.5"
                      >
                        <img
                          src={cat.icon}
                          alt={cat.label}
                          className="w-11 h-11 object-contain shrink-0 drop-shadow-md group-hover:scale-105 transition-transform"
                        />
                        <div className="min-w-0">
                          <div className="font-display font-bold text-base text-white group-hover:underline">
                            {cat.label}
                          </div>
                          <div className="text-xs text-[#E4ECFF] mt-0.5 leading-snug">
                            {cat.desc}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-5 rounded-md bg-surface text-ink border border-line grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {filteredCategories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => openCategory(cat.id)}
                        className="p-3 rounded border border-transparent hover:border-accent hover:bg-elevated flex flex-col items-center text-center gap-2 transition-colors"
                      >
                        <img src={cat.icon} alt={cat.label} className="w-10 h-10 object-contain" />
                        <span className="text-xs font-semibold text-ink leading-tight">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {activeMeta?.icon && (
                      <img src={activeMeta.icon} alt="" className="w-8 h-8 object-contain" />
                    )}
                    <div>
                      <h1 className="font-display font-extrabold text-xl sm:text-2xl text-white">
                        {activeMeta?.label}
                      </h1>
                      <p className="text-xs text-[#E4ECFF]">{activeMeta?.desc}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('home')}
                    className="aero-btn-secondary px-4 py-1.5 text-xs font-bold"
                  >
                    Back to Categories
                  </button>
                </div>

                {activeMeta?.type === 'settings' ? (
                  <div className="p-5 sm:p-6 rounded-md bg-surface text-ink border border-line shadow-lg">
                    <SettingsCategoryEditor section={activeTab} />
                  </div>
                ) : (
                  <div className="p-5 sm:p-6 rounded-md bg-[#0F1B33] text-white border border-[#2B456B] shadow-lg">
                    {activeTab === 'dashboard' && <DashboardTab blogs={blogs} stats={stats} messages={messages} />}
                    {activeTab === 'blogs' && (
                      <BlogsTab
                        blogs={blogs}
                        onRefresh={refreshData}
                        popupState={editorPopup}
                        onPopupStateChange={setEditorPopup}
                      />
                    )}
                    {activeTab === 'portfolio' && (
                      <PortfolioTab
                        projects={projects}
                        onRefresh={refreshData}
                        popupState={editorPopup}
                        onPopupStateChange={setEditorPopup}
                      />
                    )}
                    {activeTab === 'media' && <MediaManagerPanel />}
                    {activeTab === 'cv' && <CvTab />}
                    {activeTab === 'about' && <AboutTab />}
                    {activeTab === 'messages' && <MessagesTab messages={messages} onRefresh={refreshData} />}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
      )}

      {/* Draggable Floating Windows Task Manager Pop-up */}
      {tmOpen && (
        <TaskManagerTraffic
          stats={stats}
          onRefresh={refreshData}
          floating={true}
          minimized={tmMinimized}
          onMinimize={() => setTmMinimized(true)}
          onClose={() => {
            setTmOpen(false);
            setTmMinimized(false);
          }}
        />
      )}

      {/* Windows XP Bottom Taskbar for Admin Control Panel */}
      <div className="fixed bottom-0 left-0 right-0 z-[95]">
        {startOpen && (
          <div className="mb-1 ml-1 sm:ml-2 w-[calc(100vw-8px)] max-w-sm xp-window overflow-hidden">
            <div className="xp-titlebar px-3.5 py-2.5 flex items-center gap-2.5">
              <img
                src={settings?.branding?.avatarUrl || '/icons/xp/User Accounts.png'}
                alt="Admin"
                className="w-9 h-9 rounded object-cover border border-white"
              />
              <div className="min-w-0">
                <div className="font-display font-bold text-xs text-white truncate">
                  {settings?.branding?.siteName || 'MyPortfolio_OS'} Control Panel
                </div>
                <div className="text-[11px] text-white/80 truncate">{session?.email || 'Admin'}</div>
              </div>
            </div>
            <div className="p-2 bg-surface text-ink grid grid-cols-1 gap-0.5 max-h-72 overflow-y-auto text-xs">
              {CP_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    openCategory(c.id);
                    setStartOpen(false);
                  }}
                  className="flex items-center gap-2.5 px-2.5 py-1.5 rounded hover:bg-accent hover:text-accent-ink text-left"
                >
                  <img src={c.icon} alt="" className="w-4 h-4 object-contain shrink-0" />
                  <span className="font-semibold">{c.label}</span>
                </button>
              ))}
            </div>
            <div className="xp-titlebar px-3 py-1.5 flex items-center justify-between text-xs text-white">
              <a href="/" target="_blank" rel="noopener noreferrer" className="underline">
                View Public Site
              </a>
              <button
                type="button"
                onClick={async () => {
                  await adminAuth.logout();
                  setAuthed(false);
                }}
                className="px-2.5 py-0.5 rounded bg-xp-red text-white font-semibold"
              >
                Log Off
              </button>
            </div>
          </div>
        )}

        <div className="xp-taskbar h-11 flex items-center justify-between pr-3">
          <div className="flex items-center h-full gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setStartOpen((s) => !s)}
              className="xp-start-btn h-full px-4 sm:px-5 flex items-center gap-2 text-white font-display font-extrabold italic text-sm tracking-wide shrink-0"
            >
              <span className="grid grid-cols-2 gap-0.5 w-3.5 h-3.5 shrink-0" aria-hidden="true">
                <span className="bg-[#F25022] rounded-[1px]" />
                <span className="bg-[#7FBA00] rounded-[1px]" />
                <span className="bg-[#00A4EF] rounded-[1px]" />
                <span className="bg-[#FFB900] rounded-[1px]" />
              </span>
              <span>start</span>
            </button>

            <button
              type="button"
              onClick={() => setCpMinimized((m) => !m)}
              className={`h-8 px-3 rounded text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
                !cpMinimized
                  ? 'bg-[#1245A8] text-white border border-white/40 shadow-inner'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <img src="/icons/xp/Control Panel.png" alt="" className="w-4 h-4 object-contain" />
              <span>Control Panel</span>
            </button>

            {tmOpen && (
              <button
                type="button"
                onClick={() => setTmMinimized((m) => !m)}
                className={`h-8 px-3 rounded text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
                  !tmMinimized
                    ? 'bg-[#1245A8] text-white border border-white/40 shadow-inner'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                <img src="/icons/xp/Performance.png" alt="" className="w-4 h-4 object-contain" />
                <span>Windows Task Manager</span>
              </button>
            )}

            {editorPopup && (
              <button
                type="button"
                onClick={() => setEditorPopup((prev) => (prev ? { ...prev, minimized: !prev.minimized } : prev))}
                className={`h-8 px-3 rounded text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap max-w-[200px] transition-colors ${
                  !editorPopup.minimized
                    ? 'bg-[#1245A8] text-white border border-white/40 shadow-inner'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                <img src="/icons/xp/Notepad.png" alt="" className="w-4 h-4 object-contain shrink-0" />
                <span className="truncate">{editorPopup.title || 'Notepad'}</span>
              </button>
            )}

            {!tmOpen && (
              <button
                type="button"
                onClick={() => openCategory('traffic')}
                className="h-8 px-3 rounded text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap bg-white/15 text-white hover:bg-white/25 transition-colors"
              >
                <img src="/icons/xp/Performance.png" alt="" className="w-4 h-4 object-contain" />
                <span>Task Manager</span>
              </button>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-2 text-white font-mono text-xs pl-3 border-l border-white/25">
            <span>{clock || '12:00'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
