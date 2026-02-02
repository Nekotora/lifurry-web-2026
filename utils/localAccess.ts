const env = (import.meta as any).env || {};

function getBooleanEnv(value: unknown, defaultValue: boolean) {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return defaultValue;
}

export function isLocalhost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]';
}

export function canAccessLocalAdmin(): boolean {
  const allowRemote = getBooleanEnv(env.VITE_ADMIN_ALLOW_REMOTE, true);
  return allowRemote || isLocalhost();
}

export type AuthMode = 'external' | 'internal' | 'oauth' | 'disabled';

export function getAuthMode(): AuthMode {
  const mode = String(env.VITE_AUTH_MODE || '').toLowerCase();
  if (mode === 'internal' || mode === 'external' || mode === 'oauth' || mode === 'disabled') {
    return mode;
  }
  const enabled = getBooleanEnv(env.VITE_AUTH_ENABLED, true);
  return enabled ? 'oauth' : 'disabled';
}

export function isOAuthMode(): boolean {
  return getAuthMode() === 'oauth';
}

export function isAuthEnabled(): boolean {
  return getAuthMode() !== 'disabled';
}

function getReturnUrl(): string {
  if (typeof window === 'undefined') return '';
  return env.VITE_AUTH_RETURN_URL || window.location.href;
}

export function buildExternalAuthUrl(type: 'login' | 'register'): string | null {
  const base = type === 'login' ? env.VITE_AUTH_LOGIN_URL : env.VITE_AUTH_REGISTER_URL;
  if (!base) return null;
  const returnUrl = getReturnUrl();
  if (!returnUrl) return base;
  const encoded = encodeURIComponent(returnUrl);
  if (base.includes('{returnUrl}')) {
    return base.replace('{returnUrl}', encoded);
  }
  const param = env.VITE_AUTH_RETURN_PARAM || 'returnUrl';
  const separator = base.includes('?') ? '&' : '?';
  return `${base}${separator}${encodeURIComponent(param)}=${encoded}`;
}
