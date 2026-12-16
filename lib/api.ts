import axios from 'axios';
import { getApiBaseUrl } from './api-base';

const api = axios.create({
  baseURL: getApiBaseUrl(),
  withCredentials: true, // Send httpOnly cookies automatically
  headers: {
    'Content-Type': 'application/json',
  },
});

/** Pages guests may browse without being bounced to /login on 401. */
function isPublicPath(pathname: string): boolean {
  if (pathname === '/') return true;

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
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const originalRequest = error.config;

    // Avoid intercepting auth form/refresh calls (prevents loops). Guests still hit /me on
    // public pages — those 401s must not bounce to /login (see isPublicPath below).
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
          `${getApiBaseUrl()}/api/auth/refresh`,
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
