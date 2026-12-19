/**
 * API Configuration
 * Connects React Frontend to Vercel Serverless Functions (/api/*) backed by Neon Postgres
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const API = {
  base: API_BASE_URL,

  // Auth
  login: `${API_BASE_URL}/auth?action=login`,
  logout: `${API_BASE_URL}/auth?action=logout`,
  authCheck: `${API_BASE_URL}/auth?action=check`,

  // Blog
  blogs: `${API_BASE_URL}/blogs`,
  blogsPublished: `${API_BASE_URL}/blogs?published=1`,
  blogBySlug: (slug) => `${API_BASE_URL}/blogs?slug=${encodeURIComponent(slug)}`,
  blogById: (id) => `${API_BASE_URL}/blogs?id=${encodeURIComponent(id)}`,

  // CV & About
  cv: `${API_BASE_URL}/about`,
  about: `${API_BASE_URL}/about`,

  // Traffic
  trackVisit: `${API_BASE_URL}/traffic?action=track`,
  trafficStats: `${API_BASE_URL}/traffic?action=stats`,
  trafficRecent: `${API_BASE_URL}/traffic?action=recent`,
  trafficClear: `${API_BASE_URL}/traffic?action=clear`,

  // Messages
  messagesSend: `${API_BASE_URL}/messages`,
  messagesList: `${API_BASE_URL}/messages`,
  messageDelete: (id) => `${API_BASE_URL}/messages?id=${encodeURIComponent(id)}`,

  // Portfolio
  portfolio: `${API_BASE_URL}/portfolio`,
  portfolioFeatured: `${API_BASE_URL}/portfolio?featured=1`,
  portfolioCategory: (cat) => `${API_BASE_URL}/portfolio?category=${encodeURIComponent(cat)}`,

  // Site Settings (XP Control Panel CMS)
  settings: `${API_BASE_URL}/settings`,
  setupDb: `${API_BASE_URL}/setup`,
  changePassword: `${API_BASE_URL}/auth?action=change-password`,

  // Media Upload & Library (Vercel Blob)
  upload: `${API_BASE_URL}/upload`,
  media: `${API_BASE_URL}/media`,
};

/**
 * Fetch wrapper with auth token + cookie credentials support
 */
export async function apiFetch(url, method = 'GET', body = null) {
  const token = localStorage.getItem('admin_token') || '';
  const opts = {
    method,
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
    },
  };
  if (token) opts.headers['Authorization'] = `Bearer ${token}`;
  if (body) opts.body = JSON.stringify(body);

  try {
    const res = await fetch(url, opts);
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    console.warn('API fetch error:', err);
    return { ok: false, status: 0, data: null, error: err.message };
  }
}
