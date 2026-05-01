import express from 'express';

const app = express();
const PORT = Number(process.env.PORT || 3012);
/** 回退 feishu-file URL 时使用；不设则按请求的 Host 拼（反代请配 X-Forwarded-Proto） */
const getPublicBaseUrl = (req) => {
  const explicit = (process.env.PUBLIC_BASE_URL || '').trim().replace(/\/$/, '');
  if (explicit) return explicit;
  const host = req.get('host');
  if (!host) return `http://127.0.0.1:${PORT}`;
  const proto = (req.get('x-forwarded-proto') || req.protocol || 'http').split(',')[0].trim();
  return `${proto}://${host}`;
};
const FEISHU_APP_ID = process.env.FEISHU_APP_ID || 'cli_a9799ee526391bc3';
const FEISHU_APP_SECRET = process.env.FEISHU_APP_SECRET || 'S8avLwLC0TtEPGlhpttK9boqBErCQ5OV';
const FEISHU_APP_TOKEN = process.env.FEISHU_APP_TOKEN || '';
const FEISHU_WIKI_TOKEN = process.env.FEISHU_WIKI_TOKEN || 'AycmwM9CNi9hr5kv2JDcd1hcnYE';
const FEISHU_TABLE_ID = process.env.FEISHU_TABLE_ID || 'tblBWSq5Q4T4BYjF';
const FEISHU_AVATAR_FIELD = process.env.FEISHU_AVATAR_FIELD || '头像';

const FEISHU_API_BASE = process.env.FEISHU_API_BASE || 'https://open.larkoffice.com/open-apis';
const FEISHU_API_FALLBACK_BASE = process.env.FEISHU_API_FALLBACK_BASE || 'https://open.feishu.cn/open-apis';
const TOKEN_SAFETY_BUFFER_MS = 60_000;
const DEFAULT_PAGE_SIZE = 200;

let cachedTenantAccessToken = '';
let cachedTenantAccessTokenExpireAt = 0;
let cachedResolvedAppToken = '';

const isFeishuConfigured = () =>
  Boolean(FEISHU_APP_ID && FEISHU_APP_SECRET && FEISHU_TABLE_ID && (FEISHU_APP_TOKEN || FEISHU_WIKI_TOKEN));

const jsonResponse = async (response) => {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return { code: -1, msg: text };
  }
};

const fetchFromFeishu = async (path, init = {}) => {
  const bases = [FEISHU_API_BASE, FEISHU_API_FALLBACK_BASE].filter(Boolean);
  let lastError = null;

  for (const base of bases) {
    try {
      return await fetch(`${base}${path}`, init);
    } catch (error) {
      lastError = error;
    }
  }

  if (lastError) throw lastError;
  throw new Error('No Feishu API base configured.');
};

const extractErrorDetails = (error) => {
  if (!(error instanceof Error)) {
    return { raw: String(error) };
  }

  const anyError = error;
  return {
    name: error.name,
    message: error.message,
    stack: error.stack,
    cause: anyError.cause
      ? {
          name: anyError.cause?.name,
          message: anyError.cause?.message || String(anyError.cause),
          code: anyError.cause?.code,
          errno: anyError.cause?.errno,
          syscall: anyError.cause?.syscall,
        }
      : undefined,
  };
};

const sendError = (res, error, fallbackMessage = 'Unknown server error') => {
  const details = extractErrorDetails(error);
  console.error('[card-server] request failed:', details);
  return res.status(500).json({
    code: 500,
    message: details.message || fallbackMessage,
    details,
  });
};

const getTenantAccessToken = async () => {
  const now = Date.now();
  if (cachedTenantAccessToken && now < cachedTenantAccessTokenExpireAt - TOKEN_SAFETY_BUFFER_MS) {
    return cachedTenantAccessToken;
  }

  const response = await fetchFromFeishu('/auth/v3/tenant_access_token/internal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      app_id: FEISHU_APP_ID,
      app_secret: FEISHU_APP_SECRET,
    }),
  });
  const payload = await jsonResponse(response);
  if (!response.ok || payload.code !== 0 || !payload.tenant_access_token) {
    throw new Error(payload.msg || 'Failed to fetch tenant_access_token.');
  }

  cachedTenantAccessToken = payload.tenant_access_token;
  cachedTenantAccessTokenExpireAt = Date.now() + Number(payload.expire || 0) * 1000;
  return cachedTenantAccessToken;
};

const resolveBitableAppToken = async (token) => {
  if (FEISHU_APP_TOKEN) return FEISHU_APP_TOKEN;
  if (cachedResolvedAppToken) return cachedResolvedAppToken;
  if (!FEISHU_WIKI_TOKEN) {
    throw new Error('Missing FEISHU_APP_TOKEN or FEISHU_WIKI_TOKEN.');
  }

  const response = await fetchFromFeishu(
    `/wiki/v2/spaces/get_node?token=${encodeURIComponent(FEISHU_WIKI_TOKEN)}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const payload = await jsonResponse(response);
  if (!response.ok || payload.code !== 0) {
    throw new Error(payload.msg || 'Failed to resolve wiki node.');
  }

  const node = payload?.data?.node;
  const objType = String(node?.obj_type || '');
  const objToken = String(node?.obj_token || '');
  if (!objToken) {
    throw new Error('Wiki node resolved but obj_token is empty.');
  }
  if (objType !== 'bitable') {
    throw new Error(`Wiki node obj_type is "${objType}", expected "bitable".`);
  }

  cachedResolvedAppToken = objToken;
  return cachedResolvedAppToken;
};

const listAllRecords = async (token, appToken) => {
  const records = [];
  let pageToken = '';
  let hasMore = true;

  while (hasMore) {
    const query = new URLSearchParams({
      page_size: String(DEFAULT_PAGE_SIZE),
    });
    if (pageToken) query.set('page_token', pageToken);

    const response = await fetchFromFeishu(
      `/bitable/v1/apps/${encodeURIComponent(appToken)}/tables/${encodeURIComponent(
        FEISHU_TABLE_ID
      )}/records?${query.toString()}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    const payload = await jsonResponse(response);
    if (!response.ok || payload.code !== 0) {
      throw new Error(payload.msg || 'Failed to list bitable records.');
    }

    const items = payload?.data?.items || [];
    records.push(...items);
    hasMore = Boolean(payload?.data?.has_more);
    pageToken = payload?.data?.page_token || '';
    if (!hasMore) break;
  }

  return records;
};

const findAttachmentByFileName = (records, filename) => {
  const normalizedTarget = filename.trim().toLowerCase();
  for (const record of records) {
    const fields = record?.fields || {};
    const attachments = fields?.[FEISHU_AVATAR_FIELD];
    if (!Array.isArray(attachments)) continue;

    for (const file of attachments) {
      const name = String(file?.name || '').trim();
      if (!name) continue;
      if (name.toLowerCase() === normalizedTarget) {
        return file;
      }
    }
  }
  return null;
};

app.use((_, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  next();
});

app.get('/health', (_, res) => {
  res.json({
    ok: true,
    tableId: FEISHU_TABLE_ID,
    avatarField: FEISHU_AVATAR_FIELD,
    appTokenMode: FEISHU_APP_TOKEN ? 'app_token' : 'wiki_token',
  });
});

app.get('/avatar-url', (req, res) => {
  (async () => {
    const filename = String(req.query.filename || '').trim();
    if (!filename) {
      return res.status(400).json({
        code: 400,
        message: 'filename is required',
      });
    }

    if (!isFeishuConfigured()) {
      return res.status(500).json({
        code: 500,
        message:
          'Missing FEISHU_APP_ID/FEISHU_APP_SECRET/FEISHU_TABLE_ID and (FEISHU_APP_TOKEN or FEISHU_WIKI_TOKEN)',
      });
    }

    const tenantAccessToken = await getTenantAccessToken();
    const appToken = await resolveBitableAppToken(tenantAccessToken);
    const records = await listAllRecords(tenantAccessToken, appToken);
    const attachment = findAttachmentByFileName(records, filename);

    if (!attachment) {
      return res.status(404).json({
        code: 404,
        message: `Attachment not found in "${FEISHU_AVATAR_FIELD}" by filename: ${filename}`,
      });
    }

    const fileToken = attachment?.file_token;
    const urlFromRecord = attachment?.tmp_url || attachment?.url || '';

    if (!fileToken && !urlFromRecord) {
      return res.status(404).json({
        code: 404,
        message: `No downloadable url or file_token for filename: ${filename}`,
      });
    }

    return res.json({
      code: 0,
      filename,
      fileToken,
      // Prefer Feishu temporary URL if present; otherwise use local proxy.
      url: urlFromRecord || `${getPublicBaseUrl(req)}/feishu-file/${encodeURIComponent(fileToken)}`,
    });
  })().catch((error) => {
    return sendError(res, error);
  });
});

app.get('/feishu-file/:fileToken', (req, res) => {
  (async () => {
    const fileToken = String(req.params.fileToken || '').trim();
    if (!fileToken) {
      return res.status(400).json({
        code: 400,
        message: 'fileToken is required',
      });
    }
    if (!isFeishuConfigured()) {
      return res.status(500).json({
        code: 500,
        message:
          'Missing FEISHU_APP_ID/FEISHU_APP_SECRET/FEISHU_TABLE_ID and (FEISHU_APP_TOKEN or FEISHU_WIKI_TOKEN)',
      });
    }

    const tenantAccessToken = await getTenantAccessToken();
    const response = await fetchFromFeishu(`/drive/v1/medias/${encodeURIComponent(fileToken)}/download`, {
      headers: { Authorization: `Bearer ${tenantAccessToken}` },
    });

    if (!response.ok) {
      const payload = await jsonResponse(response);
      return res.status(response.status).json({
        code: response.status,
        message: payload?.msg || 'Failed to download file from Feishu.',
      });
    }

    const contentType = response.headers.get('content-type');
    if (contentType) {
      res.setHeader('Content-Type', contentType);
    }
    const contentLength = response.headers.get('content-length');
    if (contentLength) {
      res.setHeader('Content-Length', contentLength);
    }
    const contentDisposition = response.headers.get('content-disposition');
    if (contentDisposition) {
      res.setHeader('Content-Disposition', contentDisposition);
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    return res.send(buffer);
  })().catch((error) => {
    return sendError(res, error);
  });
});

app.listen(PORT, () => {
  console.log(`[card-server] listening on http://127.0.0.1:${PORT}`);
});
