






export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x2F;/g, '/')
    .replace(/&\/#x2F;/g, '/');
}

export function safeParseJson(input?: string): unknown {
  if (!input) return undefined;
  const raw = String(input).trim();
  if (!raw) return undefined;

  const tryParse = (s: string): unknown => {
    try {
      return JSON.parse(s);
    } catch {
      return undefined;
    }
  };

  
  let parsed = tryParse(raw);

  
  if (parsed === undefined && /&quot;|&amp;|&lt;|&gt;/.test(raw)) {
    parsed = tryParse(decodeHtmlEntities(raw));
  }

  
  if (typeof parsed === 'string') {
    const parsed2 = tryParse(parsed);
    if (parsed2 !== undefined) parsed = parsed2;
    else if (/&quot;|&amp;|&lt;|&gt;/.test(parsed)) {
      const parsed3 = tryParse(decodeHtmlEntities(parsed));
      if (parsed3 !== undefined) parsed = parsed3;
    }
  }

  return parsed;
}

export function safeParseJsonObject(input?: string): Record<string, any> {
  const parsed = safeParseJson(input);
  return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, any>) : {};
}


