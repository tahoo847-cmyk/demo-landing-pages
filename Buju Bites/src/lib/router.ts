import { useSyncExternalStore } from 'react';
import type { Role } from '../types';

/** Minimal hash router: #/role/screen/param — works from any static host and on refresh. */
export interface Route {
  role: Role;
  screen: string;
  param?: string;
  path: string;
}

export const ROLES: Role[] = ['customer', 'vendor', 'driver', 'admin'];

export const DEFAULT_SCREEN: Record<Role, string> = {
  customer: 'discover',
  vendor: 'overview',
  driver: 'home',
  admin: 'overview',
};

export function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const role = (ROLES.includes(parts[0] as Role) ? parts[0] : 'customer') as Role;
  const screen = parts[1] || DEFAULT_SCREEN[role];
  const param = parts[2];
  return { role, screen, param, path: `/${role}/${screen}${param ? `/${param}` : ''}` };
}

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};
const snapshot = () => window.location.hash;

export function useRoute(): Route {
  return parse(useSyncExternalStore(subscribe, snapshot));
}

/** Raw location hash, for deciding between the public landing page and the portal. */
export function useHash(): string {
  return useSyncExternalStore(subscribe, snapshot);
}

/** The public landing page lives at the site root: no hash, "#", "#/" or "#/home". */
export const isLandingHash = (hash: string) => /^#?\/?(home\/?)?$/.test(hash);

export const LANDING_PATH = '/home';

export const href = (path: string) => `#${path.startsWith('/') ? path : `/${path}`}`;

export function navigate(path: string) {
  const next = href(path);
  if (window.location.hash === next) return;
  window.location.hash = next;
}

/** Remember the last screen per role so switching roles returns you where you were. */
const LAST_KEY = 'buju-bites-last-screens';
export function rememberScreen(route: Route) {
  try {
    const all = JSON.parse(sessionStorage.getItem(LAST_KEY) || '{}');
    all[route.role] = route.path;
    sessionStorage.setItem(LAST_KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}
export function lastScreen(role: Role): string {
  try {
    const all = JSON.parse(sessionStorage.getItem(LAST_KEY) || '{}');
    return all[role] || `/${role}/${DEFAULT_SCREEN[role]}`;
  } catch {
    return `/${role}/${DEFAULT_SCREEN[role]}`;
  }
}
export function forgetScreens() {
  try {
    sessionStorage.removeItem(LAST_KEY);
  } catch {
    /* ignore */
  }
}
