/**
 * Admin Store - Synced with PHP MySQL Backend
 * Handles blog posts, CV data, about me, and traffic analytics
 * 
 * Data flow: React Frontend ↔ PHP API ↔ MySQL Database
 * Falls back to localStorage when API is unavailable (dev mode)
 */

import { API, apiFetch } from './apiConfig';
import { optimizeImageToWebp, optimizeVideo, fileToDataUrl } from './mediaOptimizer';

// ─── AUTH ───────────────────────────────────────────
export const adminAuth = {
  async login(email, password) {
    const res = await apiFetch(API.login, 'POST', { email, password });
    if (res.ok && res.data?.success) {
      localStorage.setItem('admin_token', res.data.token);
      localStorage.setItem('admin_session', JSON.stringify({
        authenticated: true,
        email: res.data.user?.email || email,
        name: res.data.user?.name || '',
        token: res.data.token,
      }));
      return { success: true, session: res.data };
    }

    if (res.status === 0 || res.status === 404) {
      const demoSession = {
        authenticated: true,
        demoMode: true,
        email: email || 'demo@local',
        name: 'Demo Admin',
        token: 'local-demo-token',
      };
      localStorage.setItem('admin_token', 'local-demo-token');
      localStorage.setItem('admin_session', JSON.stringify(demoSession));
      return { success: true, demoMode: true, session: demoSession };
    }

    return { success: false, error: res.data?.error || 'Email atau password salah' };
  },

  async logout() {
    await apiFetch(API.logout, 'POST').catch(() => {});
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_session');
  },

  async isAuthenticated() {
    const token = localStorage.getItem('admin_token');
    if (token) {
      const res = await apiFetch(API.authCheck);
      if (res.ok && res.data?.authenticated) return true;
    }
    // Fallback: check local session
    try {
      const session = JSON.parse(localStorage.getItem('admin_session'));
      return session?.authenticated === true;
    } catch {
      return false;
    }
  },

  getSession() {
    try {
      return JSON.parse(localStorage.getItem('admin_session'));
    } catch {
      return null;
    }
  },

  async changePassword({ currentPassword, newPassword, newEmail }) {
    const res = await apiFetch(API.changePassword, 'PATCH', {
      currentPassword,
      newPassword,
      newEmail,
    });
    if (res.ok && res.data?.success) {
      return { ok: true, email: res.data.email };
    }
    return { ok: false, error: res.data?.error || 'Gagal memperbarui akun admin' };
  },
};

// ─── BLOG POSTS ─────────────────────────────────────
const DEFAULT_BLOGS = [
  {
    id: 'welcome-to-portfolio-os',
    title: 'Welcome to Your Windows XP & Frutiger Aero Portfolio OS',
    slug: 'welcome-to-portfolio-os',
    category: 'Systems',
    excerpt: 'A starter guide rendered inside the Microsoft Word XP reader. Supports auto-WebP images, video uploads, and Zero-Backend Demo Mode.',
    content: `## Getting Started

This sample article is rendered inside the **Microsoft Word XP Document Reader**.

- Open **/admin** to customize your branding, portraits, icons, portfolio projects, and blog posts.
- Upload images (automatically compressed to **WebP**) or videos directly in the **Notepad Popup Editor**.
- Switch between **Bliss Day** and **Night Aero** using the taskbar theme toggle.`,
    cover_image: '/images/demo-blog-1.jpg',
    author: 'Your Name',
    date: '2026-01-01',
    read_time: '3 min read',
    published: true,
    created_at: '2026-01-01T00:00:00.000Z',
  },
];

export const blogStore = {
  // Fetch from PHP API → fallback to defaults
  async getAll() {
    const res = await apiFetch(API.blogs);
    if (res.ok && Array.isArray(res.data)) {
      return res.data.map(normalizePost);
    }
    return DEFAULT_BLOGS;
  },

  async getPublished() {
    const res = await apiFetch(API.blogsPublished);
    if (res.ok && Array.isArray(res.data)) {
      return res.data.map(normalizePost);
    }
    return DEFAULT_BLOGS.filter(b => b.published);
  },

  async getBySlug(slug) {
    const res = await apiFetch(API.blogBySlug(slug));
    if (res.ok && res.data && !res.data.error) {
      return normalizePost(res.data);
    }
    return DEFAULT_BLOGS.find(b => b.slug === slug || b.id === slug) || null;
  },

  async getById(id) {
    const res = await apiFetch(API.blogById(id));
    if (res.ok && res.data && !res.data.error) {
      return normalizePost(res.data);
    }
    return null;
  },

  async save(blog) {
    if (blog.id && blog.id !== 'new') {
      // Update
      const res = await apiFetch(`${API.blogs}?id=${blog.id}`, 'PUT', blog);
      return res.ok ? res.data : null;
    } else {
      // Create
      const res = await apiFetch(API.blogs, 'POST', blog);
      return res.ok ? res.data : null;
    }
  },

  async delete(id) {
    await apiFetch(`${API.blogs}?id=${id}`, 'DELETE');
  },
};

// Normalize blog post from API to consistent format
function normalizePost(post) {
  return {
    ...post,
    id: post.id,
    slug: post.slug || post.id,
    date: post.created_at?.split(' ')[0] || post.created_at?.split('T')[0] || '',
    published: post.published == 1 || post.published === true,
    coverImage: post.cover_image || post.coverImage || '',
    readTime: post.read_time || post.readTime || '5 min read',
  };
}

// ─── CV DATA ────────────────────────────────────────
export const cvStore = {
  async get() {
    const res = await apiFetch(API.cv);
    if (res.ok && res.data?.content) {
      return res.data.content;
    }
    // Fallback: load from static file
    return this.loadDefault();
  },

  async save(markdownContent) {
    const res = await apiFetch(API.cv, 'PUT', { content: markdownContent });
    return res.ok;
  },

  async loadDefault() {
    try {
      const res = await fetch('/data/cv-template.md');
      return await res.text();
    } catch {
      return '# CV Data not found';
    }
  },
};

export const LINKEDIN_ABOUT_DATA = {
  name: "Your Name",
  title: "Product Builder, Designer & Strategist",
  bio: "Customize your bio, work experience, education, skills, and social links directly from the Windows XP Control Panel CMS (/admin).",
  skills: [
    "Product Strategy",
    "Systems Design",
    "UI/UX Design",
    "Digital Marketing",
    "Brand Identity"
  ],
  social: {
    instagram: "@yourhandle",
    email: "hello@your-domain.com",
    linkedin: "https://linkedin.com",
    blog: "https://your-domain.com/blog",
    linktree: ""
  },
  experience: [
    {
      role: "Your Current Role",
      company: "Your Company",
      period: "2024 - Present",
      location: "Your City, Country",
      description: "Describe your key responsibilities and measurable outcomes here."
    }
  ],
  education: [
    {
      degree: "Your Degree / Major",
      school: "Your University",
      period: "2020 - 2024",
      gpa: ""
    }
  ],
  details: {
    website: "your-domain.com",
    email: "hello@your-domain.com",
    phone: "",
    location: "Your City, Country",
    availability: "Open for new projects & collaborations"
  },
  portfolio_links: [
    { label: "LinkedIn Profile", url: "https://linkedin.com" }
  ],
  section_order: ["bio", "experience", "education", "skills", "details"]
};

export const aboutStore = {
  async get() {
    const res = await apiFetch(API.about);
    if (res.ok && res.data && res.data.name) {
      const parsedExperience = Array.isArray(res.data.experience) ? res.data.experience : JSON.parse(res.data.experience || '[]');
      const parsedEducation = Array.isArray(res.data.education) ? res.data.education : JSON.parse(res.data.education || '[]');
      const parsedDetails = typeof res.data.details === 'object' ? res.data.details : JSON.parse(res.data.details || '{}');
      const parsedLinks = Array.isArray(res.data.portfolio_links) ? res.data.portfolio_links : JSON.parse(res.data.portfolio_links || '[]');
      const parsedOrder = Array.isArray(res.data.section_order) ? res.data.section_order : JSON.parse(res.data.section_order || '[]');
      const parsedCustomSkills = Array.isArray(res.data.custom_skills) ? res.data.custom_skills : JSON.parse(res.data.custom_skills || '[]');
      const parsedAchievements = Array.isArray(res.data.achievements) ? res.data.achievements : JSON.parse(res.data.achievements || '[]');
      const parsedSkills = Array.isArray(res.data.skills) ? res.data.skills : JSON.parse(res.data.skills || '[]');

      return {
        ...res.data,
        name: res.data.name || LINKEDIN_ABOUT_DATA.name,
        title: res.data.title || LINKEDIN_ABOUT_DATA.title,
        bio: res.data.bio || LINKEDIN_ABOUT_DATA.bio,
        skills: parsedSkills.length > 0 ? parsedSkills : LINKEDIN_ABOUT_DATA.skills,
        social: typeof res.data.social === 'object' ? res.data.social : JSON.parse(res.data.social || '{}'),
        experience: parsedExperience.length > 0 ? parsedExperience : LINKEDIN_ABOUT_DATA.experience,
        education: parsedEducation.length > 0 ? parsedEducation : LINKEDIN_ABOUT_DATA.education,
        details: Object.keys(parsedDetails).length > 0 ? parsedDetails : LINKEDIN_ABOUT_DATA.details,
        portfolio_links: parsedLinks.length > 0 ? parsedLinks : LINKEDIN_ABOUT_DATA.portfolio_links,
        achievements: parsedAchievements.length > 0 ? parsedAchievements : LINKEDIN_ABOUT_DATA.achievements,
        section_order: parsedOrder.length > 0 ? parsedOrder : LINKEDIN_ABOUT_DATA.section_order,
        custom_skills: parsedCustomSkills.length > 0 ? parsedCustomSkills : LINKEDIN_ABOUT_DATA.custom_skills,
        contact_menu_target: res.data.contact_menu_target || 'section'
      };
    }
    return DEFAULT_ABOUT;
  },

  async save(data) {
    const res = await apiFetch(API.about, 'PUT', data);
    return res.ok;
  },

  getLinkedInPreset() {
    return JSON.parse(JSON.stringify(LINKEDIN_ABOUT_DATA));
  }
};

// ─── TRAFFIC ANALYTICS ──────────────────────────────
export const trafficStore = {
  // Track page view → sends to PHP API → saved in MySQL
  track(page) {
    const data = {
      page,
      referrer: document.referrer || 'Direct',
      user_agent: navigator.userAgent,
      screen_size: `${window.innerWidth}x${window.innerHeight}`,
    };

    // Use sendBeacon with application/json Blob so Vercel serverless parses req.body reliably
    if (navigator.sendBeacon) {
      const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
      navigator.sendBeacon(API.trackVisit, blob);
    } else {
      fetch(API.trackVisit, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        keepalive: true,
      }).catch(() => {});
    }
  },

  async getStats() {
    const res = await apiFetch(API.trafficStats);
    if (res.ok && res.data) {
      return {
        totalViews: res.data.totalViews || 0,
        todayViews: res.data.todayViews || 0,
        weekViews: res.data.weekViews || 0,
        monthViews: res.data.monthViews || 0,
        uniqueIps: res.data.uniqueIps || 0,
        pageViews: (res.data.pageViews || []).map(p => ({ page: p.page, views: parseInt(p.views) })),
        dailyViews: (res.data.dailyViews || []).map(d => ({ date: d.date, views: parseInt(d.views) })),
        referrers: (res.data.referrers || []).map(r => ({ source: r.source, views: parseInt(r.views) })),
        devices: res.data.devices || { desktop: 0, mobile: 0, tablet: 0 },
        recentVisits: Array.isArray(res.data.recentVisits) ? res.data.recentVisits : [],
      };
    }
    return { totalViews: 0, todayViews: 0, weekViews: 0, monthViews: 0, uniqueIps: 0, pageViews: [], dailyViews: [], referrers: [], devices: { desktop: 0, mobile: 0, tablet: 0 }, recentVisits: [] };
  },

  async getRecent() {
    const res = await apiFetch(API.trafficRecent);
    return res.ok && Array.isArray(res.data) ? res.data : [];
  },

  async clear() {
    await apiFetch(API.trafficClear, 'DELETE');
  },
};

// ─── MESSAGES (CONTACT) ──────────────────────────────
export const messageStore = {
  async send(data) {
    const res = await apiFetch(API.messagesSend, 'POST', data);
    return res.ok && res.data ? res.data : { success: false, error: 'Gagal mengirim pesan' };
  },
  async getList() {
    const res = await apiFetch(API.messagesList);
    return res.ok && Array.isArray(res.data) ? res.data : [];
  },
  async updateStatus(id, status = 'replied') {
    const res = await apiFetch(API.messagesList, 'PATCH', { id, status });
    return res.ok;
  },
  async delete(id) {
    await apiFetch(API.messageDelete(id), 'DELETE');
  }
};

// ─── PORTFOLIO PROJECTS ─────────────────────────────
export const DEFAULT_PORTFOLIO = [
  {
    id: 'sample-systems-project',
    title: 'Operations & CRM Workflow OS',
    category: 'business',
    image_url: '/images/demo-project-1.jpg',
    cover_image: '/images/demo-project-1.jpg',
    tools: ['React', 'Neon Postgres', 'Systems Design', 'Automation'],
    status_label: 'Demo Case Study',
    description: `## Overview
Structured commercial workflow combining automated lead routing, SLA tracking, and real-time KPI monitoring.

### Problem & Approach
- Replaced fragmented spreadsheets with a unified relational pipeline.
- Reduced manual handoff time by 60% through automated status triggers.

**Tools:** React · Neon Postgres · Systems Design`,
    external_link: ''
  },
  {
    id: 'sample-design-project',
    title: 'Frutiger Aero Design System & UI Kit',
    category: 'ui-ux',
    image_url: '/images/demo-project-2.jpg',
    cover_image: '/images/demo-project-2.jpg',
    tools: ['Figma', 'Tailwind CSS', 'Anime.js', 'WebP Media'],
    status_label: 'Open-Source UI',
    description: `## Overview
A responsive Windows XP Luna & Frutiger Aero component system built for modern web browsers, featuring 1:1 window controls and dual Bliss Day / Night Aero themes.

**Tools:** Figma · Tailwind CSS · Anime.js`,
    external_link: ''
  }
];

export const portfolioStore = {
  async getAll(includeDrafts = false) {
    const url = includeDrafts ? `${API.portfolio}?includeDrafts=1` : API.portfolio;
    const res = await apiFetch(url);
    if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
      return res.data;
    }
    return DEFAULT_PORTFOLIO;
  },
  async getFeatured() {
    const res = await apiFetch(API.portfolioFeatured);
    if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
      return res.data;
    }
    return DEFAULT_PORTFOLIO.slice(0, 5);
  },
  async getById(id) {
    const res = await apiFetch(`${API.portfolio}?id=${encodeURIComponent(id)}`);
    if (res.ok && res.data && !res.data.error) {
      return res.data;
    }
    return DEFAULT_PORTFOLIO.find(p => String(p.id) === String(id) || p.slug === id) || null;
  },
  async getByCategory(cat) {
    const res = await apiFetch(API.portfolioCategory(cat));
    if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
      return res.data;
    }
    return DEFAULT_PORTFOLIO.filter(p => p.category === cat);
  },
  async save(project) {
    if (project.id && project.id !== 'new' && typeof project.id === 'number') {
      const res = await apiFetch(`${API.portfolio}?id=${project.id}`, 'PUT', project);
      return res.ok;
    }
    const res = await apiFetch(API.portfolio, 'POST', project);
    return res.ok;
  },
  async delete(id) {
    const res = await apiFetch(`${API.portfolio}?id=${encodeURIComponent(id)}`, 'DELETE');
    return res.ok;
  }
};

// ─── MEDIA UPLOAD & LIBRARY (VERCEL BLOB + DEMO) ───
const DEMO_MEDIA_KEY = 'winxp_demo_media';

function readDemoMedia() {
  try {
    const raw = localStorage.getItem(DEMO_MEDIA_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveDemoMedia(list) {
  try {
    localStorage.setItem(DEMO_MEDIA_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    // Ignore quota errors
  }
}

export const mediaStore = {
  async uploadMedia(file, onStatus) {
    if (!file) return { ok: false, error: 'Pilih file terlebih dahulu' };

    const isVideo = String(file.type || '').startsWith('video/');
    const isImage = String(file.type || '').startsWith('image/');
    if (!isImage && !isVideo) {
      return { ok: false, error: 'Format harus gambar (JPG/PNG/WebP/GIF) atau video (MP4/WebM)' };
    }

    let processedFile = file;
    let filename = file.name;
    let contentType = file.type;
    let savedPercent = 0;

    if (isImage) {
      onStatus?.('Mengompres gambar ke WebP...');
      const opt = await optimizeImageToWebp(file);
      processedFile = opt.file;
      filename = opt.filename;
      contentType = opt.mimeType;
      savedPercent = opt.savedPercent;
    } else if (isVideo) {
      if (file.size > 25 * 1024 * 1024) {
        return { ok: false, error: 'Ukuran video maksimal 25MB' };
      }
      onStatus?.('Mengoptimalkan video...');
      const opt = await optimizeVideo(file);
      processedFile = opt.file;
      filename = opt.filename;
      contentType = opt.mimeType;
      savedPercent = opt.savedPercent;
    }

    if (isVideo || processedFile.size > 2.8 * 1024 * 1024) {
      try {
        onStatus?.('Mengunggah langsung ke Vercel Blob...');
        const { upload } = await import('@vercel/blob/client');
        const token = localStorage.getItem('admin_token') || '';
        const folder = isVideo ? 'videos' : 'portfolio';
        const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
        const blob = await upload(`${folder}/${Date.now()}-${safeName}`, processedFile, {
          access: 'public',
          handleUploadUrl: API.upload,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        await apiFetch(API.media, 'POST', {
          url: blob.url,
          pathname: blob.pathname,
          mime_type: contentType,
          size_bytes: processedFile.size,
        }).catch(() => {});
        return {
          ok: true,
          url: blob.url,
          pathname: blob.pathname,
          filename,
          mimeType: contentType,
          sizeBytes: processedFile.size,
          savedPercent,
        };
      } catch (err) {
        if (isVideo && processedFile.size > 2 * 1024 * 1024) {
          const objUrl = URL.createObjectURL(processedFile);
          return {
            ok: true,
            url: objUrl,
            filename,
            mimeType: contentType,
            sizeBytes: processedFile.size,
            savedPercent,
            demoMode: true,
          };
        }
        if (!isImage) {
          return { ok: false, error: err?.message || 'Gagal mengunggah video ke Vercel Blob' };
        }
      }
    }

    onStatus?.('Mengunggah...');
    const dataUrl = await fileToDataUrl(processedFile);
    const base64Data = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;

    const res = await apiFetch(API.upload, 'POST', {
      filename,
      contentType,
      base64Data,
    });
    if (res.ok && res.data?.url) {
      return {
        ok: true,
        id: res.data.id,
        url: res.data.url,
        pathname: res.data.pathname || filename,
        filename,
        mimeType: contentType,
        sizeBytes: processedFile.size,
        savedPercent,
      };
    }

    if (res.status === 0 || res.status === 404) {
      const demoItem = {
        id: `demo-${Date.now()}`,
        url: dataUrl,
        pathname: filename,
        mime_type: contentType,
        size_bytes: processedFile.size,
        created_at: new Date().toISOString(),
      };
      saveDemoMedia([demoItem, ...readDemoMedia()]);
      return {
        ok: true,
        id: demoItem.id,
        url: dataUrl,
        pathname: filename,
        filename,
        mimeType: contentType,
        sizeBytes: processedFile.size,
        savedPercent,
        demoMode: true,
      };
    }

    return {
      ok: false,
      error: res.data?.error || 'Gagal mengunggah media. Pastikan Vercel Blob aktif atau paste URL langsung.',
    };
  },

  async uploadImage(file, onStatus) {
    return this.uploadMedia(file, onStatus);
  },

  async listMedia(type = 'all', q = '') {
    const params = new URLSearchParams();
    if (type && type !== 'all') params.set('type', type);
    if (q) params.set('q', q);
    const url = params.toString() ? `${API.media}?${params.toString()}` : API.media;
    const res = await apiFetch(url);
    if (res.ok && Array.isArray(res.data)) {
      return res.data;
    }
    const demo = readDemoMedia();
    return demo.filter((item) => {
      const mime = String(item.mime_type || '').toLowerCase();
      if (type === 'image' && !mime.startsWith('image/')) return false;
      if (type === 'video' && !mime.startsWith('video/')) return false;
      if (q && !`${item.pathname || ''} ${item.url || ''}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  },

  async deleteMedia(id) {
    if (!id) return false;
    if (String(id).startsWith('demo-')) {
      saveDemoMedia(readDemoMedia().filter((m) => m.id !== id));
      return true;
    }
    const res = await apiFetch(`${API.media}?id=${encodeURIComponent(id)}`, 'DELETE');
    return res.ok;
  },
};

// ─── SITE SETTINGS (CONTROL PANEL CMS) ──────────────
const DEMO_SETTINGS_KEY = 'winxp_demo_settings';

export const settingsStore = {
  async get() {
    const res = await apiFetch(API.settings);
    if (res.ok && res.data) return res.data;
    try {
      const saved = localStorage.getItem(DEMO_SETTINGS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return null;
  },
  async save(config) {
    const res = await apiFetch(API.settings, 'PUT', config);
    if (res.ok && res.data?.success) return { ok: true, settings: res.data.settings };
    if (res.status === 0 || res.status === 404) {
      try {
        localStorage.setItem(DEMO_SETTINGS_KEY, JSON.stringify(config));
        return { ok: true, settings: config, demoMode: true };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    }
    return { ok: false, error: res.data?.error || 'Gagal menyimpan pengaturan' };
  },
  async runSetup() {
    const res = await apiFetch(API.setupDb, 'POST');
    return res;
  },
};
