







export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    
    .replace(/&#x2F;/g, '/')
    .replace(/&\/#x2F;/g, '/');
}

function tryJsonParse(input: string): unknown {
  try {
    return JSON.parse(input);
  } catch {
    return undefined;
  }
}

function looseJsonFix(input: string): string {
  let s = input;

  
  s = s.replace(/,\s*([}\]])/g, '$1');

  
  s = s.replace(/([{,]\s*)'([^']+)'\s*:/g, '$1"$2":');

  s = s.replace(/:\s*'([^']*)'\s*([,}])/g, ':"$1"$2');

  return s;
}

export function safeParseJson(input?: string): unknown {
  if (!input) return undefined;
  const raw = String(input).trim();
  if (!raw) return undefined;

  
  let parsed = tryJsonParse(raw);

  
  if (parsed === undefined && /&quot;|&amp;|&lt;|&gt;/.test(raw)) {
    parsed = tryJsonParse(decodeHtmlEntities(raw));
  }

  
  if (parsed === undefined) {
    const fixed = looseJsonFix(raw);
    if (fixed !== raw) parsed = tryJsonParse(fixed);
  }

  
  if (typeof parsed === 'string') {
    const s = parsed.trim();
    let parsed2 = tryJsonParse(s);
    if (parsed2 === undefined && /&quot;|&amp;|&lt;|&gt;/.test(s)) {
      parsed2 = tryJsonParse(decodeHtmlEntities(s));
    }
    if (parsed2 === undefined) {
      const fixed2 = looseJsonFix(s);
      if (fixed2 !== s) parsed2 = tryJsonParse(fixed2);
    }
    if (parsed2 !== undefined) parsed = parsed2;
  }

  return parsed;
}

export function safeParseJsonObject(input?: string): Record<string, any> {
  const parsed = safeParseJson(input);
  return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, any>) : {};
}

export function safeParseJsonArray(input?: string): any[] {
  const parsed = safeParseJson(input);
  return Array.isArray(parsed) ? parsed : [];
}


