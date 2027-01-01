import {apiEvent} from './posthog';
import axios from 'axios';
import { getBrowserApiBaseUrl } from './api-base';

const api = axios.create({
  baseURL: getBrowserApiBaseUrl(),
  withCredentials: true, // Send httpOnly cookies automatically
  headers: {
    'Content-Type': 'application/json',
  },
});

/** Pages guests may browse without being bounced to /login on 401. */
function isPublicPath(pathname: string): boolean {
  if (pathname === '/' || pathname === '/blog' || pathname.startsWith('/blog/')) return true;

  const exact = new Set([
    '/login',
    '/signup',
    '/verify-email',
    '/forgot-password',
    '/reset-password',
    '/tools',
    '/privacy',
    '/terms',
    '/refund-policy',
    '/acceptable-use',
    '/cookies',
    '/dpa',
    '/contact',
  ]);
  if (exact.has(pathname)) return true;

  // Nested public marketing / docs surfaces
  if (pathname.startsWith('/tools/')) return true;

  return false;
}

// Request interceptor — attach active workspace ID from localStorage
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const workspaceId = localStorage.getItem('leadhub_workspace_id');
    if (workspaceId) {
      config.headers['X-Workspace-ID'] = workspaceId;
    }
  }
  return config;
});

// Response interceptor — handle 401 by redirecting to login (protected routes only)
api.interceptors.response.use(
  (response) => {
    apiEvent(response.config.method,response.config.url,response.status,response.data?.success!==false);
    return response;
  },
  async (error) => {
    const status = error.response?.status;
    const originalRequest = error.config;

    const failure = error.response?.data;
    const missing = failure?.code === 'GEMINI_KEY_REQUIRED' ||
      failure?.message === 'Add your personal Gemini API key to continue.';
    if ((missing || failure?.code === 'GEMINI_KEY_INVALID') && originalRequest &&
        !originalRequest._geminiPrompted && typeof window !== 'undefined' &&
        window.location.pathname.startsWith('/dashboard')) {
      originalRequest._geminiPrompted = true;
      const saved = await new Promise<boolean>((done) => {
        const unhandled = window.dispatchEvent(new CustomEvent('gemini-key', {
          cancelable: true,
          detail: { reason: missing ? 'missing' : 'invalid', done },
        }));
        if (unhandled) done(false);
      });
      // Retry only generation/preference requests rejected before any operation.
      const retryable = originalRequest.url === '/api/content-research/studio/gemini-report' ||
        originalRequest.url === '/api/engagement/settings' ||
        (originalRequest.url === '/api/engagement/action' &&
          JSON.parse(originalRequest.data || '{}').action === 'generate');
      if (saved && retryable &&
          (originalRequest.headers['X-Workspace-ID'] ?? null) === localStorage.getItem('leadhub_workspace_id')) {
        return api(originalRequest);
      }
    }

    // Avoid intercepting auth form/refresh calls (prevents loops). Guests still hit /me on
    // public pages — those 401s must not bounce to /login (see isPublicPath below).
    apiEvent(originalRequest?.method,originalRequest?.url,status??0,false);
    const url = originalRequest?.url ?? '';
    const isAuthRequest =
      url.includes('/api/auth/login') ||
      url.includes('/api/auth/refresh') ||
      url.includes('/api/auth/signup');

    if (status === 401 && !isAuthRequest && !originalRequest?._retry && typeof window !== 'undefined') {
      originalRequest._retry = true;
      // Try to refresh the token first
      try {
        await axios.post(
          `${getBrowserApiBaseUrl()}/api/auth/refresh`,
          {},
          { withCredentials: true },
        );
        // Retry original request
        return api(originalRequest);
      } catch (refreshErr) {
        const path = window.location.pathname;
        // Landing + other public pages must stay reachable while logged out
        if (!isPublicPath(path)) {
          window.location.href = `/login?from=${encodeURIComponent(path)}`;
        }
        return Promise.reject(refreshErr);
      }
    }
    return Promise.reject(error);
  },
);

export default api;
