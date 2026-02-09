# Lifurry (狸想城) - Project Knowledge

## Overview

Event showcase website for "狸想城" (Lifurry City), a furry convention/exhibition event. Dual frontend architecture: public-facing site + admin dashboard, backed by an Express.js mock server.

**Live domain:** www.lifurry.com | www.mitanmime.cn

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend Framework | React + TypeScript | 19.2 + ~5.8 |
| Build Tool | Vite | 6.2 |
| Styling | Tailwind CSS (v4) + PostCSS | 4.1.18 |
| Animation | Framer Motion | 12.26 |
| Icons | Lucide React | 0.553 |
| AI Chat | @google/genai | 1.29 |
| Backend | Express.js (mock server) | 4.18 |
| Module System | ESM (`"type": "module"`) | - |

---

## Development Commands

```bash
# Main app (port 3000)
npm run dev

# Admin panel (port 7001)
npm run dev:admin

# Mock server (port 3001) - run separately
cd server && node server.js

# Production builds
npm run build          # Main app → dist/
npm run build:admin    # Admin → dist-admin/
```

---

## Directory Structure

```
lifurry/
├── App.tsx                    # Main app entry (routing, auth, state)
├── AdminApp.tsx               # Admin app entry (localhost-only access)
├── index.tsx                  # React DOM mount
├── index.html                 # Main HTML (Google Fonts: Noto Sans SC, ZCOOL XiaoWei, Space Grotesk, Syncopate)
├── index.css                  # Global CSS + Tailwind v4 @theme
├── types.ts                   # Global TS types
│
├── components/                # Shared UI components (21 .tsx files)
│   ├── AIChat.tsx             # Google GenAI chat widget
│   ├── Navbar.tsx             # Top navigation bar
│   ├── AuthModal.tsx          # Login/register modal
│   ├── CustomCursor.tsx       # Custom cursor effect
│   ├── FluidBackground.tsx    # Animated background
│   ├── GlitchText.tsx         # Glitch text effect
│   ├── PageFlipContainer.tsx  # Page transition animations
│   ├── ResidentModal.tsx      # Character detail modal
│   ├── RetroGrid.tsx          # Decorative grid overlay
│   ├── ScrollAnimations.tsx   # Scroll-triggered animations
│   ├── OAuthCallback.tsx      # OAuth flow handler
│   └── admin/                 # Admin-specific components
│       ├── ConfirmDialog.tsx
│       ├── ImageUpload.tsx
│       └── ToastProvider.tsx
│
├── views/                     # Page-level views
│   ├── HomeView.tsx           # Landing page (hero, residents, tickets, news)
│   ├── StoryView.tsx          # Worldbuilding/lore page
│   ├── NewsView.tsx           # News feed
│   ├── TicketView.tsx         # Ticket purchase
│   ├── ProfileView.tsx        # User profile (ID card, tickets, applications)
│   ├── CarouselInner.tsx      # Carousel component
│   └── admin/                 # Admin dashboard views (38+ files)
│       ├── AdminLayout.tsx
│       ├── DashboardView.tsx
│       ├── GuestManageView.tsx
│       ├── NewsManageView.tsx
│       ├── MediaView.tsx
│       ├── PageConfigView.tsx
│       ├── SettingsView.tsx
│       ├── StoryPageView.tsx      # Worldview config editor
│       ├── TicketManageView.tsx
│       ├── UsersView.tsx
│       └── pages/
│           ├── types.ts           # WorldviewTabsConfig + NewsPageConfig types
│           └── components/
│               ├── WorldviewTabsSection.tsx  # Worldview tab editor
│               └── NewsPageConfigSection.tsx # News page config editor
│
├── services/                  # API layer
│   ├── api.ts                 # All REST API calls (auth, content, upload, config, oauth)
│   ├── geminiService.ts       # Google GenAI integration
│   ├── dataInit.ts            # Data initialization
│   ├── pageConfig.ts          # Page config helpers
│   ├── pageModules.ts         # Dynamic page module loading
│   └── siteData.ts            # Static site data
│
├── context/
│   └── AuthContext.tsx         # React Context for auth state
│
├── hooks/
│   └── useScrollEnhancements.ts
│
├── utils/
│   ├── localAccess.ts         # Local admin access check
│   ├── safeJson.ts            # Safe JSON parsing
│   └── urlHelper.ts           # URL construction helpers
│
├── i18n/
│   ├── index.ts
│   ├── types.ts
│   └── locales/cn.ts          # Chinese translations (all UI text)
│
├── data/
│   └── mockData.ts            # Mock data for development
│
├── admin-site/                # Admin entry point
│   ├── index.html
│   └── main.tsx
│
├── public/
│   └── images/                # All static image assets
│       ├── sucai3/            # Guest/resident page images
│       ├── sucai4/            # Ticket/card page images
│       ├── sucai5/            # News section images
│       └── *.png/svg          # Homepage, about, sidebar images
│
├── server/                    # Express mock server
│   ├── server.js              # API endpoints & seed data
│   ├── db.json                # File-based database
│   ├── package.json
│   └── uploads/               # User uploads directory
│
├── scripts/
│   ├── deploy.sh              # Linux/Nginx deployment
│   └── run-dev.ps1            # PowerShell dev runner
│
├── vite.config.ts             # Main Vite config (port 3000, proxy → lifurry.com)
├── vite.admin.config.ts       # Admin Vite config (port 7001, proxy → localhost:3001)
├── tsconfig.json              # TS config (ES2022, bundler resolution)
├── tailwind.config.cjs        # Tailwind theme (custom colors, breakpoints)
├── postcss.config.cjs
└── package.json
```

---

## Routing & Navigation

**Main app** uses a single-page view state model (not React Router):

```typescript
type ViewState = 'home' | 'story' | 'news' | 'profile' | 'tickets'
```

Navigation is managed via `view` state in App.tsx. Each view renders its corresponding `*View.tsx` component. The `profile` view is auth-gated.

**Admin app** is a separate Vite entry point with its own routing inside `AdminView`.

---

## Authentication System

Three authentication modes (configured via environment):

1. **OAuth Mode** - 次元箱 (Dimension Box) OAuth provider
   - Token stored in `localStorage`
   - Keys: `oauthApi.getAuthorizeUrl()`, `oauthApi.exchangeCodeForToken(code)`
   - OAuth account → User format conversion

2. **External Auth** - Redirect to external auth URLs
   - Built via `buildExternalAuthUrl()`

3. **Internal Auth** - Direct API auth
   - `authApi.login(identifier, password)`
   - `authApi.register({phone, password, name, email?})`

**Auth Context** provides: `user`, `isLoggedIn`, `isAdmin`, `isSuperAdmin`, `login()`, `register()`, `logout()`, `refreshUser()`

**User roles:** `RESIDENT` | `ADMIN` | `SUPER_ADMIN`
**User status:** `ACTIVE` | `INACTIVE` | `BANNED` | `DELETED`

---

## API Architecture

**Base URL:** `import.meta.env.VITE_API_URL || '/api'`
**Credentials:** Always included (cookies)
**Error handling:** Auto-retry on 401 (token refresh)

### Endpoint Groups

| Group | Prefix | Purpose |
|-------|--------|---------|
| authApi | `/auth/*` | Login, register, logout, current user |
| oauthApi | `/v0/auth/oauth/*`, `/v0/account/*` | OAuth flow (次元箱) |
| userApi | `/users/*` | User management, stats, profile |
| contentApi | `/contents/*` | CRUD for all content types |
| publicApi | `/public/*` | Public read-only content access |
| configApi | `/config/*` | Site configuration key-value pairs |
| uploadApi | `/uploads` | File upload/list/delete |

### Content Types

```typescript
type: 'PAGE' | 'NEWS' | 'RESIDENT' | 'TICKET' | 'BANNER' | 'CONFIG'
status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
```

Content supports multilingual fields: `titleCn`, `titleEn`, `titleJp`, `contentCn`, `contentEn`, `contentJp`

### Key Types

```typescript
interface Resident {
  id: string; name: string; role: string; image: string;
  category: string; description: string;
  bilibili?: string; weibo?: string; twitter?: string;
}

interface NewsItem {
  id: string; title: string; date: string; image: string;
  excerpt: string; category: string;
}

interface ChatMessage {
  role: 'user' | 'model'; text: string; isError?: boolean;
}
```

---

## Design System

### Colors (Tailwind custom)

| Token | Hex | Usage |
|-------|-----|-------|
| `lifurry-orange` | `#DF6D0A` | Primary accent, CTAs |
| `lifurry-dark` | `#5C5E48` | Dark text, dark backgrounds |
| `lifurry-gold` | `#AC9B75` | Warm accent, highlights |
| `lifurry-black` | `#2C2C2C` | Pure dark elements |
| `lifurry-bg-gray` | `#F2F2F2` | Light backgrounds |

### Breakpoints (non-standard)

```
sm: 640px | md: 1200px | lg: 1440px | xl: 1536px
```

Note: `md` is 1200px, NOT the default 768px. Mobile detection in JS uses `window.innerWidth < 768`.

### Typography

- Heading font: `Noto Sans SC` (sans-serif)
- Google Fonts loaded: Noto Sans SC, ZCOOL XiaoWei, Space Grotesk, Syncopate

### CSS Patterns

- Tailwind v4 with `@theme` directive for custom design tokens
- Background: `#fdfdf9` (warm cream)
- Custom utilities: text-shadow-sm/md/lg, snap scrolling, hide-scrollbar
- Framer Motion for all page transitions and scroll animations
- Grid animation: `grid 15s linear infinite`

---

## Static Assets

All images are in `public/images/`:

| Folder | Content |
|--------|---------|
| Root (`images/`) | Homepage banners, logos, social icons, about section, sidebar decorations |
| `images/sucai3/` | Guest/resident page: character photos, committee badges, decorations |
| `images/sucai4/` | Ticket/card page: card designs, pass graphics, decorative blocks |
| `images/sucai5/` | News section: news headers, ticker backgrounds, navigation buttons |

Image paths in code use absolute paths from public root: `/images/sucai3/嘉宾委员会.png`

---

## Environment Variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `VITE_API_URL` | `/api` | Backend API base URL |
| `VITE_ADMIN_URL` | `http://localhost:7001` | Admin panel URL |
| `VITE_FRONT_URL` | `http://localhost:3000` | Frontend URL (used by admin) |
| `ADMIN_ALLOW_REMOTE` | `true` | Allow remote admin access |
| `PORT` | `3001` | Mock server port |

---

## Mock Server (server/)

- Express.js on port 3001
- File-based DB: `server/db.json` (auto-seeds on first run)
- File uploads via Multer → `server/uploads/`
- CORS enabled with credentials
- Localhost-only admin access check available

### Seed Data

- 2 page configs (hero, story intro)
- 6 guest residents (PUBLISHED)
- 3 ticket tiers: 普票 (¥298), 赞助 (¥688), 顶赞 (¥998)
- 4 news items
- 2 config items

---

## Worldview Module (世界观模块)

The worldview/story page has 5 tabs with configurable content managed through the admin panel.

### Tab Structure

| Tab | Key | Configurable Content |
|-----|-----|---------------------|
| 理想城 | `idealCity` | Main content text (supports `\n` for line breaks) |
| 流星雨 | `meteorShower` | Multiple paragraphs (array of strings) |
| 居民 | `resident` | Intro text |
| 通行证 | `passport` | Main content text |
| 地理 | `geography` | Intro text + 3 locations (name, thumbnail, mainImage) |

### Data Types (views/admin/pages/types.ts)

```typescript
interface WorldviewTabsConfig {
  intro: StoryIntroConfig;      // Page header intro text
  idealCity: IdealCityConfig;   // Tab 1
  meteorShower: MeteorShowerConfig; // Tab 2
  resident: ResidentPageConfig;  // Tab 3
  passport: PassportConfig;      // Tab 4
  geography: GeographyConfig;    // Tab 5
}

interface GeographyLocation {
  id: string;
  name: string;       // Location name
  thumbnail: string;  // Small image path
  mainImage: string;  // Large image path
}
```

### API Endpoints

- **Save config (admin):** `PUT /api/contents/:id` with `slug: 'worldview-tabs-config'`, `type: 'CONFIG'`, `metadata: JSON.stringify(config)`
- **Fetch config (public):** `GET /api/public/contents/worldview-tabs-config` → parses `metadata` field as JSON
- **Frontend helper:** `publicApi.getWorldviewConfig()` in `services/api.ts`

### Admin Editor

Location: `views/admin/StoryPageView.tsx` + `views/admin/pages/components/WorldviewTabsSection.tsx`

Features:
- Tab navigation for each section
- Text areas for content editing
- Geography editor with 3 location cards (name/thumbnail/mainImage inputs)
- Pre-populated defaults from `getDefaultWorldviewConfig()`

### Frontend Integration

`views/StoryView.tsx` fetches config on mount:
1. Calls `publicApi.getWorldviewConfig()`
2. Merges with `getDefaultWorldviewConfig()` to ensure all fields exist
3. Falls back to hardcoded defaults if backend returns no data

---

## News Module (城中快报模块)

The news page has configurable categories and settings managed through the admin panel.

### Data Types (views/admin/pages/types.ts)

```typescript
interface NewsCategoryConfig {
  id: string;
  name: string;           // Category name
  color: string;          // Category color (hex)
  showInTabs: boolean;    // Show in frontend tab bar
}

interface NewsPageConfig {
  categories: NewsCategoryConfig[];  // Category list
  defaultCategory: string;           // Default category for new news
  pageSize: number;                  // Items per page
}
```

### Default Categories

| ID | Name | Color | Show in Tabs |
|----|------|-------|--------------|
| announcement | 公告 | #df6d0a | ✓ |
| event | 活动 | #df0a43 | ✓ |
| news | 新闻 | #7de8d2 | ✓ |
| review | 回顾 | #ac9b75 | ✗ |
| market | 市集 | #5c5e48 | ✗ |
| community | 社区 | #6b7280 | ✗ |

### API Endpoints

- **Save config (admin):** `PUT /api/contents/:id` with `slug: 'news-page-config'`, `type: 'CONFIG'`, `metadata: JSON.stringify(config)`
- **Fetch config (public):** `GET /api/public/contents/news-page-config` → parses `metadata` field as JSON
- **Frontend helper:** `publicApi.getNewsPageConfig()` in `services/api.ts`

### Admin Editor

Location: `views/admin/NewsManageView.tsx` (combined with news CRUD)

Features:
- Two-tab interface: "新闻管理" (news CRUD) and "页面配置" (config)
- Category editor with color picker and showInTabs toggle
- Live preview of category badges
- Page size and default category settings

### Frontend Integration

`views/NewsView.tsx` fetches config on mount:
1. Parallel loads `publicApi.getNewsPageConfig()` and `publicApi.getNews(50)`
2. Merges config with `getDefaultNewsPageConfig()` to ensure all fields exist
3. Generates tabs dynamically from categories where `showInTabs: true`
4. Uses category colors from config for badges

---

## Internationalization

Currently Chinese-only (`cn` locale). All UI text in `i18n/locales/cn.ts`.

Key sections: `nav`, `hero`, `home`, `story` (extensive worldbuilding lore), `news`, `profile`, `tickets`, `footer`, `auth`

---

## Key Conventions

1. **No React Router** - View state managed via `useState<ViewState>` in App.tsx
2. **CSS-first approach** - Tailwind classes, minimal inline styles
3. **Context for auth only** - Other state is local or prop-drilled
4. **Chinese-first** - All primary content in Chinese, with En/Jp fields available
5. **Image references** - Absolute paths from `/images/` (maps to `public/images/`)
6. **Admin is separate** - Different Vite config, entry point, and port
7. **Mock server is standalone** - Has its own `package.json` in `server/`
8. **Content system** - Everything is a "Content" with type discrimination
9. **Path alias** - `@/*` resolves to project root in both configs
10. **View persistence via CSS display** - Both frontend (ProfileView) and admin (AdminView) use `display: none/block` instead of conditional rendering to preserve internal state (tab, scroll, form data) when switching views. Admin uses lazy mounting via `useRef(Set)` to only mount views on first visit.
11. **Minimal exit animations** - App.tsx exit animations use short durations (0.12-0.15s) with no scale/y offset to prevent white flash between view transitions.

---

## Common Edit Patterns

When modifying this project:

- **Adding a new page:** Add to `ViewState` type in `types.ts`, create `views/NewView.tsx`, add nav entry in `Navbar.tsx` and `i18n/locales/cn.ts`, add render case in `App.tsx`
- **Adding a new component:** Create in `components/`, import in the relevant view
- **Adding API endpoints:** Add to `services/api.ts` following existing patterns, add mock endpoint in `server/server.js`
- **Adding admin features:** Add view in `views/admin/`, register in `AdminView.tsx` with lazy mount pattern (add to `mountedViews` ref and display toggle)
- **Adding images:** Place in `public/images/`, reference as `/images/filename.png`
- **Adding translations:** Add keys to `i18n/locales/cn.ts`, update `i18n/types.ts` for type safety
- **Modifying styles:** Use Tailwind classes; custom tokens defined in `index.css` @theme block and `tailwind.config.cjs`
- **Modifying worldview content:** Edit defaults in `getDefaultWorldviewConfig()` in `views/admin/pages/types.ts`, or use admin panel at `/` → 世界观模块
- **Modifying news categories:** Edit defaults in `getDefaultNewsPageConfig()` in `views/admin/pages/types.ts`, or use admin panel at 新闻管理 → 页面配置 tab
- **Avoiding view flash:** Use CSS `display: none/block` pattern instead of conditional rendering (`{condition && <Component/>}`) for tabbed/switched content. This keeps components mounted and preserves their state.

---

## Ticket Hall - Exhibition Notices (展会须知)

Exhibition notices in `TicketView.tsx` are NEWS-type content items filtered by `metadata.showInTicketNotice === true`. They support click-to-detail view matching the same pattern as the city express (NewsView) detail view, with back button, title+category badge, "展会须知" meta line, and whitespace-pre-line content body.

---

## Proxy Configuration

Both Vite configs proxy `/api` and `/uploads` to the backend server (port 3001):
- `vite.config.ts` (frontend, port 3000): proxies to `http://127.0.0.1:3001`
- `vite.admin.config.ts` (admin, port 7001): proxies to `http://localhost:3001`

**Important:** Both configs must proxy `/uploads` for image display to work. The admin config was missing this initially.
