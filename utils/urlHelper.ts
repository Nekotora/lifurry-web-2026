export function decodeUrl(url: string | null | undefined): string {
  if (!url) return '';

  return url
    .replace(/&\/#x2F;/g, '//')
    .replace(/&#x2F;/g, '/')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

const LOCAL_ASSET_PREFIXES = ['images/', 'sucai/', 'resource/', 'fonts/', 'uploads/', 'card/'];
const ROUTE_PATTERN = /\/(worldview|news(?:\/[^/]+)?|tickets|profile|card)\/?$/;

export function getRuntimeBasePath(): string {
  const base = (import.meta as any).env?.BASE_URL || './';
  if (base && base !== '/' && base !== './') {
    return base.replace(/\/$/, '');
  }

  if (typeof window === 'undefined') return '';

  const pathname = window.location.pathname.replace(/\/index\.html$/, '/');
  if (pathname === '/') return '';

  const routeMatch = pathname.match(ROUTE_PATTERN);
  if (routeMatch) {
    const basePath = pathname.slice(0, routeMatch.index || 0);
    return basePath && basePath !== '/' ? basePath : '';
  }

  const basePath = pathname.replace(/\/$/, '');
  return basePath && basePath !== '/' ? basePath : '';
}

function baseUrl(): string {
  const basePath = getRuntimeBasePath();
  if (basePath) return `${basePath}/`;

  const pathname = typeof window === 'undefined' ? '/' : window.location.pathname;
  return ROUTE_PATTERN.test(pathname) ? '/' : './';
}

export function assetUrl(url: string | null | undefined): string {
  if (!url) return '';

  const decoded = decodeUrl(url).trim();
  if (!decoded) return '';
  if (/^(https?:)?\/\//.test(decoded) || decoded.startsWith('data:') || decoded.startsWith('blob:')) {
    return decoded;
  }

  const withoutLeadingSlash = decoded.replace(/^\/+/, '');
  if (LOCAL_ASSET_PREFIXES.some((prefix) => withoutLeadingSlash.startsWith(prefix))) {
    return `${baseUrl()}${withoutLeadingSlash}`;
  }

  return decoded;
}

export function normalizeImageUrl(url: string | null | undefined): string {
  return assetUrl(url);
}
