






function getApiOrigin(): string {
  const apiBase = (import.meta as any).env?.VITE_API_URL || 'http://localhost:3001/api';
  return String(apiBase).replace(/\/api\/?$/, '');
}

export function normalizeImageUrl(input?: string): string {
  if (!input) return '';
  const raw = String(input).trim();
  if (!raw) return '';

  const decoded = raw
    .replace(/&\/#x2F;/g, '//') 
    .replace(/&#x2F;/g, '/')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');


  // Absolute URL stays
  if (decoded.startsWith('http')) return decoded;

  // uploads should always come from backend origin
  const apiOrigin = getApiOrigin();
  if (decoded.startsWith('/uploads/')) return `${apiOrigin}${decoded}`;
  if (decoded.startsWith('uploads/')) return `${apiOrigin}/${decoded}`;

  // local public assets (front/admin) stay relative to current origin
  if (decoded.startsWith('/')) return decoded;
  return `/${decoded}`;
}


