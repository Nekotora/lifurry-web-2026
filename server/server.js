import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { fileURLToPath } from 'url';

const app = express();
const PORT = Number(process.env.PORT || 3001);
const resolveAllowRemote = () => {
  const raw = process.env.ADMIN_ALLOW_REMOTE ?? process.env.VITE_ADMIN_ALLOW_REMOTE;
  if (raw === undefined) return false;
  return raw === 'true';
};
const ALLOW_REMOTE = resolveAllowRemote();

// OAuth configuration (次元箱)
const OAUTH_CLIENT_ID = process.env.OAUTH_CLIENT_ID || '';
const OAUTH_CLIENT_SECRET = process.env.OAUTH_CLIENT_SECRET || '';
const OAUTH_API_BASE = process.env.OAUTH_API_BASE || 'https://connect.dimensionbox.cn';
const OAUTH_REDIRECT_URI = process.env.OAUTH_REDIRECT_URI || '';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'db.json');
const UPLOAD_DIR = path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// ─── Security: Allowed origins for CORS ───
const ALLOWED_ORIGINS = (process.env.CORS_ORIGINS || '').split(',').filter(Boolean);
app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (server-to-server, curl, etc.)
    if (!origin) return cb(null, true);
    if (ALLOWED_ORIGINS.length === 0) return cb(null, true);
    if (ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
    // Allow localhost in development
    try {
      const url = new URL(origin);
      if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') return cb(null, true);
    } catch { /* ignore */ }
    cb(null, false);
  },
  credentials: true,
}));
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(UPLOAD_DIR));

// ─── Security headers ───
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '0');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Helper to wrap response
const success = (data) => ({ success: true, data });
const error = (msg) => ({ success: false, error: msg });
const toText = (value) => (value === undefined || value === null ? '' : String(value));
const toMetadata = (value) => {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value);
  } catch {
    return '';
  }
};
const normalizeContentInput = (input = {}) => {
  const normalized = { ...input };
  if (Object.prototype.hasOwnProperty.call(input, 'type')) normalized.type = toText(input.type);
  if (Object.prototype.hasOwnProperty.call(input, 'slug')) normalized.slug = toText(input.slug);
  if (Object.prototype.hasOwnProperty.call(input, 'titleCn')) normalized.titleCn = toText(input.titleCn);
  if (Object.prototype.hasOwnProperty.call(input, 'titleEn')) normalized.titleEn = toText(input.titleEn);
  if (Object.prototype.hasOwnProperty.call(input, 'titleJp')) normalized.titleJp = toText(input.titleJp);
  if (Object.prototype.hasOwnProperty.call(input, 'contentCn')) normalized.contentCn = toText(input.contentCn);
  if (Object.prototype.hasOwnProperty.call(input, 'contentEn')) normalized.contentEn = toText(input.contentEn);
  if (Object.prototype.hasOwnProperty.call(input, 'contentJp')) normalized.contentJp = toText(input.contentJp);
  if (Object.prototype.hasOwnProperty.call(input, 'metadata')) normalized.metadata = toMetadata(input.metadata);
  if (Object.prototype.hasOwnProperty.call(input, 'image')) normalized.image = toText(input.image);
  if (Object.prototype.hasOwnProperty.call(input, 'images')) normalized.images = toText(input.images);
  return normalized;
};

const nowIso = () => new Date().toISOString();

// ─── Password hashing (scrypt) ───
const SALT_LENGTH = 32;
const KEY_LENGTH = 64;

function hashPassword(password) {
  const salt = crypto.randomBytes(SALT_LENGTH);
  const hash = crypto.scryptSync(password, salt, KEY_LENGTH);
  return `${salt.toString('hex')}:${hash.toString('hex')}`;
}

function verifyPassword(password, stored) {
  const [saltHex, hashHex] = stored.split(':');
  if (!saltHex || !hashHex) return false;
  const salt = Buffer.from(saltHex, 'hex');
  const storedHash = Buffer.from(hashHex, 'hex');
  const hash = crypto.scryptSync(password, salt, KEY_LENGTH);
  return crypto.timingSafeEqual(hash, storedHash);
}

// ─── Session management (in-memory, token-based) ───
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const sessions = new Map(); // token -> { userId, expiresAt }

function createSession(userId) {
  const token = crypto.randomBytes(48).toString('hex');
  sessions.set(token, { userId, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function getSession(token) {
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return session;
}

function deleteSession(token) {
  sessions.delete(token);
}

// Clean expired sessions every 30 minutes
setInterval(() => {
  const now = Date.now();
  for (const [token, session] of sessions) {
    if (now > session.expiresAt) sessions.delete(token);
  }
}, 30 * 60 * 1000);

// ─── Auth middleware ───
function extractToken(req) {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) return auth.slice(7);
  // Also check cookie
  const cookies = req.headers.cookie;
  if (cookies) {
    const match = cookies.split(';').map(c => c.trim()).find(c => c.startsWith('session_token='));
    if (match) return match.split('=')[1];
  }
  return null;
}

function authMiddleware(req, res, next) {
  const token = extractToken(req);
  const session = getSession(token);
  if (!session) {
    return res.status(401).json(error('未登录或登录已过期'));
  }
  const user = (db.users || []).find(u => u.id === session.userId);
  if (!user || user.status !== 'ACTIVE') {
    deleteSession(token);
    return res.status(401).json(error('用户不存在或已被禁用'));
  }
  req.user = user;
  req.sessionToken = token;
  next();
}

// ─── Rate limiting (simple in-memory) ───
const rateLimitMap = new Map(); // ip -> { count, resetAt }
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 20; // max 20 auth attempts per minute

function rateLimit(req, res, next) {
  const ip = req.headers['x-real-ip'] || req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip;
  const now = Date.now();
  let entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
    rateLimitMap.set(ip, entry);
  }
  entry.count++;
  if (entry.count > RATE_LIMIT_MAX) {
    return res.status(429).json(error('请求过于频繁，请稍后再试'));
  }
  next();
}

// Clean rate limit entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of rateLimitMap) {
    if (now > entry.resetAt) rateLimitMap.delete(ip);
  }
}, 5 * 60 * 1000);

// ─── Input validation ───
function validatePhone(phone) {
  if (typeof phone !== 'string') return false;
  // Allow international format: +CC followed by 6-15 digits
  return /^\+?\d{6,18}$/.test(phone);
}

function validatePassword(password) {
  if (typeof password !== 'string') return '密码格式无效';
  if (password.length < 8) return '密码长度至少为8位';
  if (password.length > 128) return '密码长度不能超过128位';
  if (!/[a-z]/.test(password)) return '密码必须包含小写字母';
  if (!/[A-Z]/.test(password)) return '密码必须包含大写字母';
  if (!/\d/.test(password)) return '密码必须包含数字';
  return null;
}

function validateName(name) {
  if (typeof name !== 'string') return false;
  const trimmed = name.trim();
  return trimmed.length >= 1 && trimmed.length <= 30;
}

function sanitizeString(str, maxLen = 200) {
  if (typeof str !== 'string') return '';
  return str.slice(0, maxLen).trim();
}

// ─── User helpers ───
function toPublicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    phone: user.phone ? user.phone.slice(0, 3) + '****' + user.phone.slice(-4) : undefined,
    email: user.email || undefined,
    name: user.name,
    role: user.role,
    avatar: user.avatar || undefined,
    bio: user.bio || undefined,
    race: user.race || undefined,
    qq: user.qq || undefined,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

const createContent = (data) => {
  const normalized = normalizeContentInput(data);
  const timestamp = nowIso();
  return {
    id: `cnt_${crypto.randomUUID()}`,
    type: toText(normalized.type),
    slug: toText(normalized.slug),
    titleCn: toText(normalized.titleCn),
    titleEn: toText(normalized.titleEn),
    titleJp: toText(normalized.titleJp),
    contentCn: toText(normalized.contentCn),
    contentEn: toText(normalized.contentEn),
    contentJp: toText(normalized.contentJp),
    metadata: toMetadata(normalized.metadata),
    image: toText(normalized.image),
    images: toText(normalized.images),
    sortOrder: Number.isFinite(data.sortOrder) ? data.sortOrder : 0,
    status: data.status || 'DRAFT',
    authorId: data.authorId || 'local-admin',
    createdAt: data.createdAt || timestamp,
    updatedAt: data.updatedAt || timestamp,
    publishedAt: data.publishedAt,
  };
};

const seedDb = () => {
  const timestamp = nowIso();
  const heroConfig = {
    locationCn: '',
    locationEn: '',
    locationJp: '',
    dateCn: '',
    dateEn: '',
    dateJp: '',
    titleCn: '',
    titleEn: '',
    titleJp: '',
    subtitleCn: '',
    subtitleEn: '',
    subtitleJp: '',
    backgroundImage: '/images/banner背景.png',
  };

  const storyIntroConfig = {
    contentCn:
      '星空，一切愿望的起始之地，亦是我们的诞生之地。每当夜空中划过一颗流星，都将有 数不清的新生命在理想的幻境中诞生。这些愿望建造起层层高楼，构筑起你我的血肉。',
  };

  const guestSeeds = [
    { image: '/resource/lifurry-main.jpg' },
    { image: '/resource/lifurry-guotang.jpg' },
    { image: '/resource/lifurry-yanwu.jpg' },
    { image: '/resource/lifurry-yintan.jpg' },
    { image: '/resource/lifurry-main.jpg' },
    { image: '/resource/lifurry-guotang.jpg' },
  ];

  const guests = guestSeeds.map((seed, index) =>
    createContent({
      type: 'RESIDENT',
      slug: `guest-${index + 1}`,
      titleCn: '一个名字',
      titleEn: '一个名字',
      titleJp: '一个名字',
      contentCn: '',
      contentEn: '',
      contentJp: '',
      image: seed.image,
      sortOrder: index,
      status: 'PUBLISHED',
      metadata: JSON.stringify({
        role: { cn: '头衔', en: '头衔', jp: '头衔' },
        category: { cn: '特邀嘉宾', en: '特邀嘉宾', jp: '特邀嘉宾' },
      }),
      createdAt: timestamp,
      updatedAt: timestamp,
      publishedAt: timestamp,
    })
  );

  const tickets = [
    {
      slug: 'ticket-basic',
      titleCn: '普票',
      price: '298',
      desc: '基础入场与全套周边物料包',
      sortOrder: 0,
    },
    {
      slug: 'ticket-support',
      titleCn: '赞助',
      price: '688',
      desc: '包含普票所有权益及进阶专属装备',
      sortOrder: 1,
    },
    {
      slug: 'ticket-top',
      titleCn: '顶赞',
      price: '998',
      desc: '包含普票所有权益及进阶专属装备',
      sortOrder: 2,
    },
  ].map((item) =>
    createContent({
      type: 'TICKET',
      slug: item.slug,
      titleCn: item.titleCn,
      contentCn: item.desc,
      sortOrder: item.sortOrder,
      status: 'PUBLISHED',
      metadata: JSON.stringify({
        price: item.price,
      }),
      createdAt: timestamp,
      updatedAt: timestamp,
      publishedAt: timestamp,
    })
  );

  const news = [
    {
      slug: 'news-featured',
      titleCn: '特别礼遇标题标题你好',
      excerpt: '一些描述...',
      date: '2026/01/12',
      image: '/images/sucai5/暂用图.png',
    },
    {
      slug: 'news-2',
      titleCn: '标题标题标题标题标题标题',
      excerpt: '正文缩略版正文缩略版正文缩略版正文缩略版...',
      date: '2026/01/12',
      image: '/images/sucai5/暂用图.png',
    },
    {
      slug: 'news-3',
      titleCn: '标题标题标题标题标题标题',
      excerpt: '正文缩略版正文缩略版正文缩略版正文缩略版...',
      date: '2026/01/12',
      image: '/images/sucai5/暂用图.png',
    },
    {
      slug: 'news-4',
      titleCn: '标题标题标题标题标题标题',
      excerpt: '正文缩略版正文缩略版正文缩略版正文缩略版...',
      date: '2026/01/12',
      image: '/images/sucai5/暂用图.png',
    },
  ].map((item, index) =>
    createContent({
      type: 'NEWS',
      slug: item.slug,
      titleCn: item.titleCn,
      contentCn: item.excerpt,
      image: item.image,
      sortOrder: index,
      status: 'PUBLISHED',
      metadata: JSON.stringify({
        category: '公告',
        date: item.date,
      }),
      createdAt: timestamp,
      updatedAt: timestamp,
      publishedAt: timestamp,
    })
  );

  const configs = [
    createContent({
      type: 'CONFIG',
      slug: 'hero-config',
      titleCn: '首页 Hero 配置',
      status: 'PUBLISHED',
      metadata: JSON.stringify(heroConfig),
      createdAt: timestamp,
      updatedAt: timestamp,
      publishedAt: timestamp,
    }),
    createContent({
      type: 'CONFIG',
      slug: 'story-intro-config',
      titleCn: '首页简介配置',
      status: 'PUBLISHED',
      metadata: JSON.stringify(storyIntroConfig),
      createdAt: timestamp,
      updatedAt: timestamp,
      publishedAt: timestamp,
    }),
  ];

  return {
    contents: [...configs, ...guests, ...tickets, ...news],
    uploads: [],
    users: [],
  };
};

const backupDbBeforeOverwrite = (reason) => {
  if (!fs.existsSync(DB_PATH)) return;
  const stat = fs.statSync(DB_PATH);
  if (stat.size === 0) return;
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = path.join(__dirname, `db.backup-${ts}.json`);
  fs.copyFileSync(DB_PATH, backupPath);
  console.warn(`[backup] db.json backed up to ${path.basename(backupPath)} (reason: ${reason})`);
};

const loadDb = () => {
  if (!fs.existsSync(DB_PATH)) {
    const seeded = seedDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(seeded, null, 2), 'utf-8');
    return seeded;
  }

  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw || '{}');
    if (!parsed.contents || !Array.isArray(parsed.contents) || parsed.contents.length === 0) {
      backupDbBeforeOverwrite('contents empty or missing, re-seeding');
      const seeded = seedDb();
      fs.writeFileSync(DB_PATH, JSON.stringify(seeded, null, 2), 'utf-8');
      return seeded;
    }
    if (!parsed.uploads || !Array.isArray(parsed.uploads)) {
      parsed.uploads = [];
    }
    if (!parsed.users || !Array.isArray(parsed.users)) {
      parsed.users = [];
    }
    if (!parsed.uidMappings || typeof parsed.uidMappings !== 'object' || Array.isArray(parsed.uidMappings)) {
      parsed.uidMappings = {};
    }
    if (typeof parsed.uidCounter !== 'number') {
      parsed.uidCounter = Object.keys(parsed.uidMappings).length;
    }
    const seeded = seedDb();
    const hasType = (type) => parsed.contents.some((item) => item.type === type);
    if (!hasType('RESIDENT')) {
      parsed.contents.push(...seeded.contents.filter((item) => item.type === 'RESIDENT'));
    }
    if (!hasType('TICKET')) {
      parsed.contents.push(...seeded.contents.filter((item) => item.type === 'TICKET'));
    }
    if (!hasType('NEWS')) {
      parsed.contents.push(...seeded.contents.filter((item) => item.type === 'NEWS'));
    }
    const existingSlugs = new Set(parsed.contents.map((item) => item.slug));
    seeded.contents
      .filter((item) => item.type === 'CONFIG')
      .forEach((item) => {
        if (!existingSlugs.has(item.slug)) {
          parsed.contents.push(item);
        }
      });
    fs.writeFileSync(DB_PATH, JSON.stringify(parsed, null, 2), 'utf-8');
    return parsed;
  } catch (err) {
    backupDbBeforeOverwrite(`JSON parse failed: ${err.message}`);
    const seeded = seedDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(seeded, null, 2), 'utf-8');
    return seeded;
  }
};

const saveDb = () => {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
};

let db = loadDb();

const isLocalRequest = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  const forwardedIp = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const realIp = req.headers['x-real-ip'];
  const raw = (forwardedIp || realIp || req.ip || req.connection?.remoteAddress || '')
    .split(',')[0]
    .trim();
  const normalized = raw.startsWith('::ffff:') ? raw.replace('::ffff:', '') : raw;
  return normalized === '127.0.0.1' || normalized === '::1';
};

// Access control: only block non-public admin APIs for remote access
const adminOnlyMiddleware = async (req, res, next) => {
  // 方式1：本地 session（内部登录）
  const token = extractToken(req);
  const session = getSession(token);
  if (session) {
    const user = (db.users || []).find(u => u.id === session.userId);
    if (user && user.status === 'ACTIVE' && (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN')) {
      req.user = user;
      req.sessionToken = token;
      return next();
    }
  }

  // 方式2：v0 OAuth token — 验证次元箱账号是否为 administrator
  if (token) {
    try {
      const resp = await fetch('http://api.lifurry.com/api/v0/account', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (resp.ok) {
        const json = await resp.json();
        if (json.code === 0 && json.data && json.data.administrator === true) {
          req.user = { id: json.data.uuid, name: json.data.username, role: 'ADMIN' };
          return next();
        }
      }
    } catch { /* v0 不可达，继续检查 */ }
  }

  // 方式3：本地请求（开发用）
  if (isLocalRequest(req)) return next();
  return res.status(403).json(error('需要管理员权限'));
};

const buildPaginated = (items, page, limit) => {
  const total = items.length;
  const safeLimit = Math.max(1, Number(limit) || 20);
  const safePage = Math.max(1, Number(page) || 1);
  const start = (safePage - 1) * safeLimit;
  const paged = items.slice(start, start + safeLimit);
  return {
    items: paged,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
};

const applyContentFilters = (contents, query) => {
  let result = [...contents];
  if (query.type) {
    result = result.filter((item) => item.type === query.type);
  }
  if (query.status) {
    result = result.filter((item) => item.status === query.status);
  }
  if (query.search) {
    const keyword = String(query.search).toLowerCase();
    const toSearchable = (value) => toText(value).toLowerCase();
    result = result.filter((item) => {
      const haystack = [
        toSearchable(item.titleCn),
        toSearchable(item.titleEn),
        toSearchable(item.titleJp),
        toSearchable(item.slug),
      ];
      return haystack.some((value) => value.includes(keyword));
    });
  }
  result.sort((a, b) => {
    const orderDiff = (a.sortOrder || 0) - (b.sortOrder || 0);
    if (orderDiff !== 0) return orderDiff;
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
  return result;
};

// ══════════════════════════════════════════════════
// AUTH ENDPOINTS (Internal mode: phone + password)
// ══════════════════════════════════════════════════

// Set session cookie helper
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const COOKIE_SECURE = IS_PRODUCTION ? '; Secure' : '';

function setSessionCookie(res, token) {
  res.setHeader('Set-Cookie',
    `session_token=${token}; Path=/; HttpOnly; SameSite=Lax${COOKIE_SECURE}; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
  );
}

function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', `session_token=; Path=/; HttpOnly; SameSite=Lax${COOKIE_SECURE}; Max-Age=0`);
}

// POST /api/auth/register
app.post('/api/auth/register', rateLimit, (req, res) => {
  const { phone, password, name, email } = req.body || {};

  // Validate
  if (!phone || !password || !name) {
    return res.status(400).json(error('请填写手机号、密码和昵称'));
  }
  if (!validatePhone(phone)) {
    return res.status(400).json(error('请输入有效的手机号'));
  }
  const pwError = validatePassword(password);
  if (pwError) {
    return res.status(400).json(error(pwError));
  }
  if (!validateName(name)) {
    return res.status(400).json(error('昵称长度需在1-30个字符之间'));
  }

  // Check duplicate phone
  const existing = (db.users || []).find(u => u.phone === phone);
  if (existing) {
    return res.status(409).json(error('该手机号已注册'));
  }

  const timestamp = nowIso();
  const user = {
    id: `usr_${crypto.randomUUID()}`,
    phone,
    email: email ? sanitizeString(email, 100) : '',
    name: sanitizeString(name, 30),
    passwordHash: hashPassword(password),
    role: 'RESIDENT',
    avatar: '',
    bio: '',
    race: 'Human',
    qq: '',
    status: 'ACTIVE',
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  if (!db.users) db.users = [];
  db.users.push(user);
  saveDb();

  const token = createSession(user.id);
  setSessionCookie(res, token);

  return res.json(success({ user: toPublicUser(user) }));
});

// POST /api/auth/login
app.post('/api/auth/login', rateLimit, (req, res) => {
  const { identifier, password } = req.body || {};

  if (!identifier || !password) {
    return res.status(400).json(error('请输入手机号和密码'));
  }

  const user = (db.users || []).find(u =>
    u.phone === identifier || u.email === identifier
  );

  if (!user) {
    return res.status(401).json(error('手机号或密码错误'));
  }

  if (user.status === 'BANNED') {
    return res.status(403).json(error('该账号已被禁用'));
  }

  if (!verifyPassword(password, user.passwordHash)) {
    return res.status(401).json(error('手机号或密码错误'));
  }

  const token = createSession(user.id);
  setSessionCookie(res, token);

  return res.json(success({ user: toPublicUser(user) }));
});

// POST /api/auth/logout
app.post('/api/auth/logout', (req, res) => {
  const token = extractToken(req);
  if (token) deleteSession(token);
  clearSessionCookie(res);
  return res.json(success(true));
});

// POST /api/auth/refresh
app.post('/api/auth/refresh', (req, res) => {
  const token = extractToken(req);
  const session = getSession(token);
  if (!session) {
    return res.status(401).json(error('登录已过期'));
  }
  // Extend session
  session.expiresAt = Date.now() + SESSION_TTL_MS;
  return res.json(success(true));
});

// GET /api/users/profile (authenticated)
app.get('/api/users/profile', (req, res) => {
  const token = extractToken(req);
  const session = getSession(token);
  if (!session) {
    return res.json({ success: false });
  }
  const user = (db.users || []).find(u => u.id === session.userId);
  if (!user || user.status !== 'ACTIVE') {
    return res.json({ success: false });
  }
  return res.json(success(toPublicUser(user)));
});

// PUT /api/users/profile (authenticated)
app.put('/api/users/profile', authMiddleware, (req, res) => {
  const { name, avatar, bio, race, qq, email } = req.body || {};
  const index = db.users.findIndex(u => u.id === req.user.id);
  if (index === -1) return res.status(404).json(error('用户不存在'));

  if (name !== undefined) db.users[index].name = sanitizeString(name, 30);
  if (avatar !== undefined) db.users[index].avatar = sanitizeString(avatar, 500);
  if (bio !== undefined) db.users[index].bio = sanitizeString(bio, 200);
  if (race !== undefined) db.users[index].race = sanitizeString(race, 30);
  if (qq !== undefined) db.users[index].qq = sanitizeString(qq, 20);
  if (email !== undefined) db.users[index].email = sanitizeString(email, 100);
  db.users[index].updatedAt = nowIso();
  saveDb();

  return res.json(success(toPublicUser(db.users[index])));
});

// PUT /api/users/password (authenticated)
app.put('/api/users/password', authMiddleware, rateLimit, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    return res.status(400).json(error('请填写当前密码和新密码'));
  }
  const pwError = validatePassword(newPassword);
  if (pwError) {
    return res.status(400).json(error(pwError));
  }
  if (!verifyPassword(currentPassword, req.user.passwordHash)) {
    return res.status(401).json(error('当前密码错误'));
  }
  const index = db.users.findIndex(u => u.id === req.user.id);
  db.users[index].passwordHash = hashPassword(newPassword);
  db.users[index].updatedAt = nowIso();
  saveDb();
  return res.json(success(true));
});

// ══════════════════════════════════════════════════
// OAUTH ENDPOINTS (次元箱 proxy)
// ══════════════════════════════════════════════════

// GET /api/v0/auth/oauth/authorize
app.get('/api/v0/auth/oauth/authorize', rateLimit, (_req, res) => {
  if (!OAUTH_CLIENT_ID || !OAUTH_REDIRECT_URI) {
    return res.status(500).json({ code: 500, message: 'OAuth 未配置', data: null });
  }
  const state = crypto.randomBytes(16).toString('hex');
  const url = `${OAUTH_API_BASE}/oauth/authorize?client_id=${encodeURIComponent(OAUTH_CLIENT_ID)}&redirect_uri=${encodeURIComponent(OAUTH_REDIRECT_URI)}&response_type=code&state=${state}`;
  return res.json({ code: 0, message: 'success', data: { url } });
});

// POST /api/v0/auth/oauth/callback
app.post('/api/v0/auth/oauth/callback', rateLimit, async (req, res) => {
  const { code } = req.body || {};
  if (!code || typeof code !== 'string') {
    return res.status(400).json({ code: 400, message: '缺少授权码', data: null });
  }
  if (!OAUTH_CLIENT_ID || !OAUTH_CLIENT_SECRET) {
    return res.status(500).json({ code: 500, message: 'OAuth 未配置', data: null });
  }

  try {
    // Exchange code for token with the OAuth provider
    const tokenRes = await fetch(`${OAUTH_API_BASE}/oauth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: OAUTH_CLIENT_ID,
        client_secret: OAUTH_CLIENT_SECRET,
        code,
        grant_type: 'authorization_code',
        redirect_uri: OAUTH_REDIRECT_URI,
      }),
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text().catch(() => '');
      console.error('OAuth token exchange failed:', tokenRes.status, errText);
      return res.status(502).json({ code: 502, message: '授权失败，请重试', data: null });
    }

    const tokenData = await tokenRes.json();

    // The expected response format from 次元箱:
    // { code: 0, message: 'success', data: { token: '...', account: {...} } }
    if (tokenData.code !== 0 && tokenData.code !== 200 && !tokenData.data?.token) {
      return res.status(502).json({ code: 502, message: tokenData.message || '授权失败', data: null });
    }

    return res.json({
      code: 0,
      message: 'success',
      data: tokenData.data,
    });
  } catch (err) {
    console.error('OAuth callback error:', err);
    return res.status(502).json({ code: 502, message: '无法连接到授权服务器', data: null });
  }
});

// GET /api/uid-mapping — 根据 OAuth UUID 获取（或分配）lifurry 站内 UID
app.get('/api/uid-mapping', (req, res) => {
  const uuid = (req.query.uuid || '').trim();
  if (!uuid) {
    return res.status(400).json({ success: false, message: '缺少 uuid 参数' });
  }
  if (!db.uidMappings) db.uidMappings = {};
  if (typeof db.uidCounter !== 'number') db.uidCounter = Object.keys(db.uidMappings).length;

  if (db.uidMappings[uuid]) {
    return res.json({ success: true, uid: db.uidMappings[uuid] });
  }
  // 分配新 UID
  db.uidCounter += 1;
  db.uidMappings[uuid] = db.uidCounter;
  saveDb();
  return res.json({ success: true, uid: db.uidCounter });
});

// GET /api/v0/account/me (proxy to OAuth provider)
app.get('/api/v0/account/me', async (req, res) => {
  const auth = req.headers.authorization;
  if (!auth) {
    return res.status(401).json({ code: 401, message: '未授权', data: null });
  }

  try {
    const meRes = await fetch(`${OAUTH_API_BASE}/api/v0/account/me`, {
      method: 'GET',
      headers: { 'Authorization': auth },
    });

    if (!meRes.ok) {
      return res.status(meRes.status).json({ success: false });
    }

    const data = await meRes.json();
    return res.json(data);
  } catch {
    return res.status(502).json({ success: false });
  }
});

// POST /api/v0/auth/logout (proxy to OAuth provider)
app.post('/api/v0/auth/logout', async (req, res) => {
  const auth = req.headers.authorization;
  if (auth) {
    try {
      await fetch(`${OAUTH_API_BASE}/api/v0/auth/logout`, {
        method: 'POST',
        headers: { 'Authorization': auth },
      });
    } catch {
      // Ignore logout errors from OAuth provider
    }
  }
  return res.json({ code: 0, message: 'success' });
});

// ══════════════════════════════════════════════════
// USER MANAGEMENT (admin endpoints)
// ══════════════════════════════════════════════════

app.get('/api/users', adminOnlyMiddleware, (req, res) => {
  const { page = 1, limit = 20, role, status, search } = req.query;
  let items = [...(db.users || [])];

  if (role) items = items.filter(u => u.role === role);
  if (status) items = items.filter(u => u.status === status);
  if (search) {
    const keyword = String(search).toLowerCase();
    items = items.filter(u =>
      (u.name || '').toLowerCase().includes(keyword) ||
      (u.phone || '').includes(keyword) ||
      (u.email || '').toLowerCase().includes(keyword)
    );
  }

  const publicItems = items.map(toPublicUser);
  return res.json(success(buildPaginated(publicItems, page, limit)));
});

app.put('/api/users/:id/role', adminOnlyMiddleware, (req, res) => {
  const { role } = req.body || {};
  if (!['RESIDENT', 'ADMIN', 'SUPER_ADMIN'].includes(role)) {
    return res.status(400).json(error('无效的角色'));
  }
  const index = (db.users || []).findIndex(u => u.id === req.params.id);
  if (index === -1) return res.status(404).json(error('用户不存在'));
  db.users[index].role = role;
  db.users[index].updatedAt = nowIso();
  saveDb();
  return res.json(success(toPublicUser(db.users[index])));
});

app.post('/api/users/:id/ban', adminOnlyMiddleware, (req, res) => {
  const index = (db.users || []).findIndex(u => u.id === req.params.id);
  if (index === -1) return res.status(404).json(error('用户不存在'));
  db.users[index].status = 'BANNED';
  db.users[index].updatedAt = nowIso();
  saveDb();
  // Invalidate all sessions for this user
  for (const [token, session] of sessions) {
    if (session.userId === req.params.id) sessions.delete(token);
  }
  return res.json(success(true));
});

app.post('/api/users/:id/unban', adminOnlyMiddleware, (req, res) => {
  const index = (db.users || []).findIndex(u => u.id === req.params.id);
  if (index === -1) return res.status(404).json(error('用户不存在'));
  db.users[index].status = 'ACTIVE';
  db.users[index].updatedAt = nowIso();
  saveDb();
  return res.json(success(true));
});

app.get('/api/users/stats', adminOnlyMiddleware, (_req, res) => {
  const users = db.users || [];
  res.json(
    success({
      total: users.length,
      residents: users.filter(u => u.role === 'RESIDENT').length,
      admins: users.filter(u => u.role === 'ADMIN').length,
      superAdmins: users.filter(u => u.role === 'SUPER_ADMIN').length,
      active: users.filter(u => u.status === 'ACTIVE').length,
      banned: users.filter(u => u.status === 'BANNED').length,
    })
  );
});

// ══════════════════════════════════════════════════
// AVATAR PROXY
// ══════════════════════════════════════════════════

app.get('/api/avatar-proxy', async (req, res) => {
  const { url } = req.query;
  if (!url || typeof url !== 'string') {
    return res.status(400).json(error('缺少 url 参数'));
  }
  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return res.status(400).json(error('不支持的协议'));
    }
    const resp = await fetch(url, {
      headers: { 'User-Agent': 'LiFurry-AvatarProxy/1.0' },
      signal: AbortSignal.timeout(8000),
    });
    if (!resp.ok) {
      return res.status(resp.status).end();
    }
    const contentType = resp.headers.get('content-type');
    if (contentType) res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    const buffer = Buffer.from(await resp.arrayBuffer());
    res.send(buffer);
  } catch {
    res.status(502).json(error('获取头像失败'));
  }
});

// ══════════════════════════════════════════════════
// UPLOADS
// ══════════════════════════════════════════════════

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const storedName = `${crypto.randomUUID()}${ext}`;
    cb(null, storedName);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (_req, file, cb) => {
    // Only allow images and common document types
    const allowedMimes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
      'application/pdf', 'application/zip',
    ];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('不支持的文件类型'));
    }
  },
});

app.post('/api/uploads', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json(error('未收到文件'));
  }

  const file = req.file;
  const record = {
    id: `upl_${crypto.randomUUID()}`,
    filename: file.originalname,
    storedName: file.filename,
    mimeType: file.mimetype,
    size: file.size,
    path: file.path,
    url: `/uploads/${file.filename}`,
    alt: sanitizeString(req.body?.alt || '', 200),
    category: sanitizeString(req.body?.category || '', 50),
    uploaderId: req.user?.id || 'anonymous',
    createdAt: nowIso(),
  };

  db.uploads.push(record);
  saveDb();
  return res.json(success(record));
});

app.get('/api/uploads', (req, res) => {
  const { page = 1, limit = 20, search, category } = req.query;
  let items = [...db.uploads];
  if (category) {
    items = items.filter((item) => item.category === category);
  }
  if (search) {
    const keyword = String(search).toLowerCase();
    items = items.filter((item) => item.filename.toLowerCase().includes(keyword));
  }
  items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return res.json(success(buildPaginated(items, page, limit)));
});

app.delete('/api/uploads/:id', (req, res) => {
  const index = db.uploads.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json(error('文件不存在'));
  }
  const [removed] = db.uploads.splice(index, 1);
  if (removed?.path && fs.existsSync(removed.path)) {
    fs.unlinkSync(removed.path);
  }
  saveDb();
  return res.json(success(true));
});

// ══════════════════════════════════════════════════
// PUBLIC CONTENT
// ══════════════════════════════════════════════════

app.get('/api/public/contents', (req, res) => {
  const { type, limit } = req.query;
  let items = db.contents.filter((item) => item.status === 'PUBLISHED');
  if (type) {
    items = items.filter((item) => item.type === type);
  }
  items.sort((a, b) => {
    const orderDiff = (a.sortOrder || 0) - (b.sortOrder || 0);
    if (orderDiff !== 0) return orderDiff;
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
  const limited = limit ? items.slice(0, Number(limit)) : items;
  res.json(success(limited));
});

app.get('/api/public/contents/:slug', (req, res) => {
  const item = db.contents.find((content) => content.slug === req.params.slug);
  if (!item || item.status !== 'PUBLISHED') {
    return res.status(404).json(error('内容不存在'));
  }
  return res.json(success(item));
});

// ══════════════════════════════════════════════════
// ADMIN CONTENT (protected by adminOnlyMiddleware)
// ══════════════════════════════════════════════════

app.get('/api/contents', adminOnlyMiddleware, (req, res) => {
  try {
    const items = applyContentFilters(db.contents, req.query);
    const paginated = buildPaginated(items, req.query.page, req.query.limit);
    res.json(success(paginated));
  } catch (err) {
    console.error('Failed to load contents:', err);
    res.status(500).json(error('Failed to load contents'));
  }
});

app.get('/api/contents/stats', adminOnlyMiddleware, (_req, res) => {
  const total = db.contents.length;
  const published = db.contents.filter((item) => item.status === 'PUBLISHED').length;
  const draft = db.contents.filter((item) => item.status === 'DRAFT').length;
  const byType = db.contents.reduce((acc, item) => {
    acc[item.type] = (acc[item.type] || 0) + 1;
    return acc;
  }, {});
  res.json(success({ total, published, draft, byType }));
});

app.get('/api/contents/:id', adminOnlyMiddleware, (req, res) => {
  const item = db.contents.find((content) => content.id === req.params.id);
  if (!item) {
    return res.status(404).json(error('内容不存在'));
  }
  res.json(success(item));
});

app.post('/api/contents', adminOnlyMiddleware, (req, res) => {
  const data = normalizeContentInput(req.body || {});
  if (!data.type || !data.slug) {
    return res.status(400).json(error('缺少必要字段'));
  }
  const exists = db.contents.find((content) => content.slug === data.slug && content.type === data.type);
  if (exists) {
    return res.status(409).json(error('slug 已存在'));
  }
  const content = createContent({
    ...data,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    publishedAt: data.status === 'PUBLISHED' ? nowIso() : undefined,
  });
  db.contents.push(content);
  saveDb();
  return res.json(success(content));
});

app.put('/api/contents/:id', adminOnlyMiddleware, (req, res) => {
  const index = db.contents.findIndex((content) => content.id === req.params.id);
  if (index === -1) {
    return res.status(404).json(error('内容不存在'));
  }
  const existing = db.contents[index];
  const updates = normalizeContentInput(req.body || {});
  const next = {
    ...existing,
    ...updates,
    updatedAt: nowIso(),
  };
  if (updates.status === 'PUBLISHED' && !existing.publishedAt) {
    next.publishedAt = nowIso();
  }
  db.contents[index] = next;
  saveDb();
  return res.json(success(next));
});

app.post('/api/contents/:id/publish', adminOnlyMiddleware, (req, res) => {
  const index = db.contents.findIndex((content) => content.id === req.params.id);
  if (index === -1) {
    return res.status(404).json(error('内容不存在'));
  }
  db.contents[index].status = 'PUBLISHED';
  db.contents[index].publishedAt = nowIso();
  db.contents[index].updatedAt = nowIso();
  saveDb();
  return res.json(success(db.contents[index]));
});

app.post('/api/contents/:id/unpublish', adminOnlyMiddleware, (req, res) => {
  const index = db.contents.findIndex((content) => content.id === req.params.id);
  if (index === -1) {
    return res.status(404).json(error('内容不存在'));
  }
  db.contents[index].status = 'DRAFT';
  db.contents[index].updatedAt = nowIso();
  saveDb();
  return res.json(success(db.contents[index]));
});

app.delete('/api/contents/:id', adminOnlyMiddleware, (req, res) => {
  const index = db.contents.findIndex((content) => content.id === req.params.id);
  if (index === -1) {
    return res.status(404).json(error('内容不存在'));
  }
  const [removed] = db.contents.splice(index, 1);
  saveDb();
  return res.json(success(removed));
});

// ══════════════════════════════════════════════════
// CONFIG
// ══════════════════════════════════════════════════

app.get('/api/public/config', (_req, res) => {
  res.json(success({}));
});

app.get('/api/config', adminOnlyMiddleware, (_req, res) => {
  const configs = db.contents.filter(c => c.type === 'CONFIG');
  const result = {};
  for (const c of configs) {
    try {
      result[c.slug] = JSON.parse(c.metadata || '{}');
    } catch {
      result[c.slug] = {};
    }
  }
  res.json(success(result));
});

app.get('/api/config/:key', adminOnlyMiddleware, (req, res) => {
  const config = db.contents.find(c => c.type === 'CONFIG' && c.slug === req.params.key);
  if (!config) return res.status(404).json(error('配置不存在'));
  try {
    res.json(success({ key: config.slug, value: JSON.parse(config.metadata || '{}') }));
  } catch {
    res.json(success({ key: config.slug, value: {} }));
  }
});

app.put('/api/config/:key', adminOnlyMiddleware, (req, res) => {
  const { value } = req.body || {};
  const index = db.contents.findIndex(c => c.type === 'CONFIG' && c.slug === req.params.key);
  if (index === -1) {
    // Create new config
    const content = createContent({
      type: 'CONFIG',
      slug: req.params.key,
      titleCn: req.params.key,
      status: 'PUBLISHED',
      metadata: JSON.stringify(value),
    });
    db.contents.push(content);
  } else {
    db.contents[index].metadata = JSON.stringify(value);
    db.contents[index].updatedAt = nowIso();
  }
  saveDb();
  res.json(success(true));
});

app.put('/api/config/bulk', adminOnlyMiddleware, (req, res) => {
  const { configs } = req.body || {};
  if (!configs || typeof configs !== 'object') {
    return res.status(400).json(error('无效的配置数据'));
  }
  for (const [key, value] of Object.entries(configs)) {
    const index = db.contents.findIndex(c => c.type === 'CONFIG' && c.slug === key);
    if (index === -1) {
      db.contents.push(createContent({
        type: 'CONFIG',
        slug: key,
        titleCn: key,
        status: 'PUBLISHED',
        metadata: JSON.stringify(value),
      }));
    } else {
      db.contents[index].metadata = JSON.stringify(value);
      db.contents[index].updatedAt = nowIso();
    }
  }
  saveDb();
  res.json(success(true));
});

// ══════════════════════════════════════════════════
// START SERVER
// ══════════════════════════════════════════════════

app.listen(PORT, () => {
  console.log(`Lifurry Server running on http://localhost:${PORT}`);
  if (OAUTH_CLIENT_ID) {
    console.log(`OAuth mode: enabled (provider: ${OAUTH_API_BASE})`);
  } else {
    console.log('OAuth mode: disabled (no OAUTH_CLIENT_ID configured)');
  }
  console.log(`Internal auth: enabled`);
  console.log(`Remote admin access: ${ALLOW_REMOTE ? 'allowed' : 'localhost only'}`);
});
