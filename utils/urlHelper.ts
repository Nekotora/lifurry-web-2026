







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




export function normalizeImageUrl(url: string | null | undefined): string {
  if (!url) return '';
  
  
  const decoded = decodeUrl(url);
  
  
  if (decoded.startsWith('http') || decoded.startsWith('/')) {
    return decoded;
  }
  
  return `/${decoded}`;
}

