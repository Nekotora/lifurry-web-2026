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
  if (raw === undefined) return true;
  return raw === 'true';
};
const ALLOW_REMOTE = resolveAllowRemote();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'db.json');
const UPLOAD_DIR = path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(UPLOAD_DIR));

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
  };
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
      const seeded = seedDb();
      fs.writeFileSync(DB_PATH, JSON.stringify(seeded, null, 2), 'utf-8');
      return seeded;
    }
    if (!parsed.uploads || !Array.isArray(parsed.uploads)) {
      parsed.uploads = [];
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
  } catch {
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

app.use((req, res, next) => {
  if (ALLOW_REMOTE) return next();
  if (isLocalRequest(req)) return next();
  return res.status(403).json(error('后台仅允许本地访问'));
});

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

// Uploads
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const storedName = `${crypto.randomUUID()}${ext}`;
    cb(null, storedName);
  },
});
const upload = multer({ storage });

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
    alt: req.body?.alt || '',
    category: req.body?.category || '',
    uploaderId: 'local-admin',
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

// Public content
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

// Admin content
app.get('/api/contents', (req, res) => {
  try {
    const items = applyContentFilters(db.contents, req.query);
    const paginated = buildPaginated(items, req.query.page, req.query.limit);
    res.json(success(paginated));
  } catch (err) {
    console.error('Failed to load contents:', err);
    res.status(500).json(error('Failed to load contents'));
  }
});

app.get('/api/contents/stats', (_req, res) => {
  const total = db.contents.length;
  const published = db.contents.filter((item) => item.status === 'PUBLISHED').length;
  const draft = db.contents.filter((item) => item.status === 'DRAFT').length;
  const byType = db.contents.reduce((acc, item) => {
    acc[item.type] = (acc[item.type] || 0) + 1;
    return acc;
  }, {});
  res.json(success({ total, published, draft, byType }));
});

app.get('/api/contents/:id', (req, res) => {
  const item = db.contents.find((content) => content.id === req.params.id);
  if (!item) {
    return res.status(404).json(error('内容不存在'));
  }
  res.json(success(item));
});

app.post('/api/contents', (req, res) => {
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

app.put('/api/contents/:id', (req, res) => {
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

app.post('/api/contents/:id/publish', (req, res) => {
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

app.post('/api/contents/:id/unpublish', (req, res) => {
  const index = db.contents.findIndex((content) => content.id === req.params.id);
  if (index === -1) {
    return res.status(404).json(error('内容不存在'));
  }
  db.contents[index].status = 'DRAFT';
  db.contents[index].updatedAt = nowIso();
  saveDb();
  return res.json(success(db.contents[index]));
});

app.delete('/api/contents/:id', (req, res) => {
  const index = db.contents.findIndex((content) => content.id === req.params.id);
  if (index === -1) {
    return res.status(404).json(error('内容不存在'));
  }
  const [removed] = db.contents.splice(index, 1);
  saveDb();
  return res.json(success(removed));
});

app.get('/api/users/profile', (_req, res) => {
  res.json(success(null));
});

app.get('/api/users/stats', (_req, res) => {
  res.json(
    success({
      total: 0,
      residents: 0,
      admins: 0,
      superAdmins: 0,
      active: 0,
      banned: 0,
    })
  );
});

app.get('/api/public/config', (_req, res) => {
  res.json(success({}));
});

// Start Server
app.listen(PORT, () => {
  console.log(`Mock Server running on http://localhost:${PORT}`);
});
