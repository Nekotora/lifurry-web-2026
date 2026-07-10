import React, { useState, useEffect, useCallback, useRef, useMemo, lazy, Suspense } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import FluidBackground from './components/FluidBackground';
import AIChat from './components/AIChat';
import Navbar from './components/Navbar';
import MobileMenu from './components/MobileMenu';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import ResidentModal from './components/ResidentModal';
import OAuthCallback, {
  isOAuthCallback,
  getStoredOAuthToken,
  getStoredOAuthAccount,
  clearOAuthStorage,
} from './components/OAuthCallback';
import { RetroGrid } from './components/RetroGrid';
import { GlowOrb } from './components/AdvancedDecorations';
import { ViewState, Language, Resident } from './types';
import { translations } from './i18n';
import { authApi, oauthApi, fetchSiteUid, User, OAuthAccount } from './services/api';
import { buildExternalAuthUrl, getAuthMode, isAuthEnabled, isOAuthMode } from './utils/localAccess';

// Route <-> ViewState mapping
const viewToPath: Record<ViewState, string> = {
  home: '/',
  story: '/worldview',
  news: '/news',
  tickets: '/tickets',
  profile: '/profile',
  card: '/card',
};

const pathToView: Record<string, ViewState> = {
  '/': 'home',
  '/worldview': 'story',
  '/news': 'news',
  '/tickets': 'tickets',
  '/profile': 'profile',
  '/card': 'card',
};

// Lazy load views for code splitting
const HomeView = lazy(() => import('./views/HomeView'));
const StoryView = lazy(() => import('./views/StoryView'));
const NewsView = lazy(() => import('./views/NewsView'));
const TicketView = lazy(() => import('./views/TicketView'));
const ProfileView = lazy(() => import('./views/ProfileView'));
const CardView = lazy(() => import('./views/CardView'));
const STATIC_SITE_MODE = true;

const App: React.FC = () => {
  const lang: Language = 'cn';
  const location = useLocation();
  const navigate = useNavigate();

  // Derive view from current URL pathname; redirect unknown paths to /
  const view: ViewState = useMemo(() => {
    const matched = pathToView[location.pathname];
    if (STATIC_SITE_MODE && matched === 'profile') return 'home';
    if (matched) return matched;
    // /news/:id → news view
    if (location.pathname.startsWith('/news/')) return 'news';
    if (location.pathname !== '/') return 'home';
    return 'home';
  }, [location.pathname]);

  // Redirect unknown routes to / (skip API/OAuth/upload paths handled by server)
  useEffect(() => {
    if (STATIC_SITE_MODE && location.pathname === '/profile') {
      navigate('/', { replace: true });
      return;
    }
    if (
      !pathToView[location.pathname] &&
      location.pathname !== '/' &&
      !location.pathname.startsWith('/news/') &&
      !location.pathname.startsWith('/api') &&
      !location.pathname.startsWith('/uploads') &&
      !location.pathname.startsWith('/oauth')
    ) {
      navigate('/', { replace: true });
    }
  }, [location.pathname, navigate]);

  // setView wrapper: navigates to the mapped URL path
  const setView = useCallback((v: ViewState, newsId?: string) => {
    if (v === 'news' && newsId) {
      navigate(`/news/${newsId}`);
    } else {
      navigate(viewToPath[v] || '/');
    }
  }, [navigate]);
  const [showAuth, setShowAuth] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedResident, setSelectedResident] = useState<Resident | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [localProfile, setLocalProfile] = useState({ name: '访客', race: 'Human', bio: '', qq: '', email: '' });
  const [isLoading, setIsLoading] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);
  const [chatLoginPromptOpen, setChatLoginPromptOpen] = useState(false);
  const [isOAuthCallbackProcessing, setIsOAuthCallbackProcessing] = useState(false);
  const [oauthToken, setOauthToken] = useState<string | null>(null);
  const [siteUid, setSiteUid] = useState<number | null>(null);
  const [bgReady, setBgReady] = useState(false);
  const bgTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const authMode = getAuthMode();
  const authEnabled = !STATIC_SITE_MODE && isAuthEnabled();
  const oauthMode = isOAuthMode();

  const t = translations[lang];
  const loginPromptText = '请先登录';

  // Delay background decorations until content transition finishes
  useEffect(() => {
    clearTimeout(bgTimerRef.current);
    const needsBg = view !== 'home' && view !== 'tickets' && view !== 'news';
    if (needsBg) {
      setBgReady(false);
      bgTimerRef.current = setTimeout(() => setBgReady(true), 450);
    } else {
      setBgReady(false);
    }
    return () => clearTimeout(bgTimerRef.current);
  }, [view]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 检测 OAuth 回调
  useEffect(() => {
    if (oauthMode && isOAuthCallback()) {
      setIsOAuthCallbackProcessing(true);
    }
  }, [oauthMode]);

  // 初始化认证状态
  useEffect(() => {
    if (!authEnabled) {
      setIsLoading(false);
      return;
    }

    const checkAuth = async () => {
      // OAuth 模式：从 localStorage 恢复登录状态
      if (oauthMode) {
        const storedToken = getStoredOAuthToken();
        const storedAccount = getStoredOAuthAccount();

        if (storedToken) {
          setOauthToken(storedToken);
          let account = storedAccount;
          // 尝试回源拉最新资料，静默失败回退到缓存
          try {
            const API_BASE = import.meta.env.VITE_API_URL || '/api';
            const res = await fetch(`${API_BASE}/v0/account`, {
              headers: { 'Authorization': `Bearer ${storedToken}` },
            });
            if (res.ok) {
              const json = await res.json();
              if (json.code === 0 && json.data) {
                account = json.data;
                localStorage.setItem('oauth_account', JSON.stringify(account));
              }
            }
          } catch { /* 网络不可达时用缓存 */ }

          if (account) {
          // 将 OAuth 账户信息转换为 User 格式
            const oauthUser: User = {
              id: account.uuid,
              name: account.username || account.nickname || '用户',
              email: account.email || undefined,
              phone: account.phone || undefined,
              avatar: account.avatar || undefined,
              role: account.administrator ? 'ADMIN' : 'RESIDENT',
              status: 'ACTIVE',
              createdAt: new Date(account.created_at).toISOString(),
              updatedAt: new Date().toISOString(),
            };
            setUser(oauthUser);
            // 获取 lifurry 站内 UID
            if (account.id) setSiteUid(account.id);
          } else {
            setUser(null);
          }
        }
        setIsLoading(false);
        return;
      }

      // 传统认证模式
      try {
        const response = await authApi.getCurrentUser();
        if (response.success && response.data) {
          setUser(response.data);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      }
      setIsLoading(false);
    };
    checkAuth();
  }, [authEnabled, oauthMode]);

  useEffect(() => {
    const root = document.getElementById('root');
    if (view === 'home' || view === 'story') {
      // Home & Story use their own scroll handling — disable native scrolling
      document.documentElement.style.overflow = 'hidden';
      document.documentElement.style.height = '100%';
      document.body.style.overflow = 'hidden';
      document.body.style.height = '100%';
      if (root) {
        root.style.overflow = 'hidden';
        root.style.height = '100%';
      }
    } else {
      // Other pages use native scrolling — clear inline overrides
      // so the viewport handles scrolling naturally
      document.documentElement.style.overflow = '';
      document.documentElement.style.height = 'auto';
      document.body.style.overflow = '';
      document.body.style.height = 'auto';
      if (root) {
        root.style.overflow = '';
        root.style.height = 'auto';
      }
      window.scrollTo(0, 0);
    }
    return () => {
      document.documentElement.style.overflow = '';
      document.documentElement.style.height = '';
      document.body.style.overflow = '';
      document.body.style.height = '';
      if (root) {
        root.style.overflow = '';
        root.style.height = '';
      }
    };
  }, [view]);

  const isLoggedIn = authEnabled && !!user;
  const isAdmin = authEnabled && (user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN');
  const adminUrl = (import.meta as any).env?.VITE_ADMIN_URL || 'http://localhost:7001';

  // In OAuth mode, skip the auth modal and directly redirect to 次元箱
  const triggerAuth = useCallback((show: boolean) => {
    if (show && oauthMode) {
      oauthApi.getAuthorizeUrl().then((response) => {
        if (response.message === 'success' && response.data?.url) {
          window.location.href = response.data.url;
        }
      }).catch(() => {});
      return;
    }
    setShowAuth(show);
  }, [oauthMode]);

  // Guard profile view behind login - redirect to home and show auth modal
  const guardedSetView = useCallback((v: ViewState, newsId?: string) => {
    if (v === 'profile' && authEnabled && !user) {
      triggerAuth(true);
      return;
    }
    setSelectedNewsId(v === 'news' && newsId ? newsId : null);
    setView(v);
  }, [authEnabled, user, setView, triggerAuth]);

  // If user logs out while on profile, redirect to home
  useEffect(() => {
    if (view === 'profile' && authEnabled && !user && !isLoading) {
      setView('home');
    }
  }, [view, authEnabled, user, isLoading]);

  // OAuth 登录成功处理
  const handleOAuthSuccess = useCallback((token: string, account: OAuthAccount) => {
    setOauthToken(token);
    // 将 OAuth 账户信息转换为 User 格式
    const oauthUser: User = {
      id: account.uuid,
      name: account.username || account.nickname || '用户',
      email: account.email || undefined,
      phone: account.phone || undefined,
      avatar: account.avatar || undefined,
      role: account.administrator ? 'ADMIN' : 'RESIDENT',
      status: 'ACTIVE',
      createdAt: new Date(account.created_at).toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setUser(oauthUser);
    // 使用后端 account.id 作为 UID
    if (account.id) setSiteUid(account.id);
    setIsOAuthCallbackProcessing(false);

    // 跳转到首页
    setTimeout(() => {
      navigate('/', { replace: true });
    }, 1000);
  }, [navigate]);

  // OAuth 登录失败处理
  const handleOAuthError = useCallback((error: string) => {
    console.error('OAuth login failed:', error);
    setIsOAuthCallbackProcessing(false);
    // 保持在当前页面，显示错误信息（由 OAuthCallback 组件处理）
  }, []);

  const handleLogin = async (identifier: string, password: string) => {
    // OAuth 模式：跳转到次元箱授权
    if (oauthMode) {
      try {
        const response = await oauthApi.getAuthorizeUrl();
        if (response.message === 'success' && response.data?.url) {
          window.location.href = response.data.url;
          return true;
        }
        throw new Error(response.message || '获取授权链接失败');
      } catch (error) {
        throw new Error(error instanceof Error ? error.message : '获取授权链接失败');
      }
    }

    // 外部认证模式
    if (authMode === 'external') {
      const url = buildExternalAuthUrl('login');
      if (!url) {
        throw new Error('未配置外部登录地址');
      }
      window.location.href = url;
      return true;
    }

    // 内部认证模式
    const response = await authApi.login(identifier, password);
    if (response.success && response.data) {
      setUser(response.data.user);
      return true;
    }
    throw new Error(response.error || '登录失败');
  };

  const handleRegister = async (data: { phone: string; password: string; name: string }) => {
    // OAuth 模式：同登录，跳转到次元箱授权
    if (oauthMode) {
      return handleLogin('', '');
    }

    // 外部认证模式
    if (authMode === 'external') {
      const url = buildExternalAuthUrl('register') || buildExternalAuthUrl('login');
      if (!url) {
        throw new Error('未配置外部注册地址');
      }
      window.location.href = url;
      return true;
    }

    // 内部认证模式
    const response = await authApi.register(data);
    if (response.success && response.data) {
      setUser(response.data.user);
      return true;
    }
    throw new Error(response.error || '注册失败');
  };

  const handleLogout = async () => {
    try {
      // OAuth 模式：清除本地存储并调用登出接口
      if (oauthMode && oauthToken) {
        await oauthApi.logout(oauthToken);
        clearOAuthStorage();
        setOauthToken(null);
      } else {
        await authApi.logout();
      }
    } finally {
      setUser(null);
    }
  };

  const handlePurchase = () => {
    window.open('https://shop1682322041.v.weidian.com/?userid=1682322041&pid=1769925268282&urlIntercept=0&pageType=0&wfr=decoration-qrcode&vc_h5QrCode=1&spider_token=c319', '_blank');
  };
  const handleOpenChat = () => {
    if (authEnabled && !isLoggedIn) {
      setChatLoginPromptOpen(true);
      return;
    }
    setChatOpen(true);
  };

  const handleChatLogin = () => {
    setChatLoginPromptOpen(false);
    triggerAuth(true);
  };
  const profileUser = authEnabled && user
    ? { uid: siteUid ? String(siteUid).padStart(6, '0') : '000000', name: user.name, race: user.race || 'Human', bio: user.bio || '', qq: (user as any).qq || '', email: user.email || '', avatar: user.avatar }
    : { uid: '000000', ...localProfile };

  const handleProfileUpdate = (next: { name: string; race: string; bio: string; qq: string; email: string; avatar?: string }) => {
    if (authEnabled && user) {
      setUser((prev) => (prev ? { ...prev, ...next } : prev));
    } else {
      setLocalProfile(next);
    }
  };

  // 显示 OAuth 回调处理页面
  if (isOAuthCallbackProcessing) {
    return (
      <OAuthCallback
        onSuccess={handleOAuthSuccess}
        onError={handleOAuthError}
      />
    );
  }

  if (isLoading && view !== 'home') {
    return (
      <div className="h-screen flex items-center justify-center bg-[#fdfdf9]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-emerald-900/50 font-zh">正在加载...</p>
        </div>
      </div>
    );
  }

  // Keep /card as a standalone utility page without site chrome.
  if (view === 'card') {
    return (
      <div className="min-h-screen bg-white text-zinc-900">
        <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center"><div className="w-8 h-8 border-2 border-[#df6d0a] border-t-transparent rounded-full animate-spin" /></div>}>
          <CardView />
        </Suspense>
      </div>
    );
  }

  return (
    <div className={`relative text-emerald-950 selection:bg-orange-100 selection:text-orange-900 bg-[#fdfdf9] overflow-x-hidden ${view === 'profile' ? 'h-screen overflow-y-hidden' : 'min-h-screen'}`}>
      <FluidBackground />

      {/* 动态背景装饰 - not on home or tickets, delayed until content ready */}
      <AnimatePresence>
        {bgReady && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <RetroGrid
              className="fixed inset-0 z-0"
              angle={65}
              cellSize={80}
              opacity={0.15}
              lightLineColor="#10b981"
            />
            <GlowOrb
              color="#10b981"
              size="large"
              position={{ x: 80, y: 20 }}
              intensity={0.3}
              className="fixed z-0"
            />
            <GlowOrb
              color="#DF6D0A"
              size="medium"
              position={{ x: 15, y: 70 }}
              intensity={0.25}
              className="fixed z-0"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <Navbar
        t={t}
        view={view}
        setView={guardedSetView}
        isLoggedIn={isLoggedIn}
        setShowAuth={triggerAuth}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        isAdmin={isAdmin}
        authEnabled={authEnabled}
        showAdminEntry={false}
        onAdminClick={() => window.open(adminUrl, '_blank', 'noopener,noreferrer')}
        onLogout={handleLogout}
        userName={user?.name}
        userAvatar={user?.avatar}
        isHome={view === 'home'}
        hideAuthEntry={STATIC_SITE_MODE}
        hideProfileEntry={STATIC_SITE_MODE}
      />

      <MobileMenu
        t={t}
        isOpen={mobileMenuOpen}
        view={view}
        setView={guardedSetView}
        onClose={() => setMobileMenuOpen(false)}
        hideProfileEntry={STATIC_SITE_MODE}
      />

      <main className={`min-h-screen transition-all duration-500 bg-[#fdfdf9] ${view === 'home' ? '' : 'pt-[80px]'}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            className="w-full"
            key={view}
            initial={view === 'story' || view === 'home'
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: 12 }
            }
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: {
                duration: 0.35,
                ease: [0.25, 0.46, 0.45, 0.94],
                opacity: { duration: 0.25 },
                y: { duration: 0.3 },
              }
            }}
            exit={{
              opacity: 0,
              transition: {
                duration: 0.1,
                ease: 'easeOut',
              }
            }}
          >
            <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center"><div className="w-8 h-8 border-2 border-[#df6d0a] border-t-transparent rounded-full animate-spin" /></div>}>
              {(() => {
                switch (view) {
                  case 'home':
                    return <HomeView t={t} setView={guardedSetView} setSelectedResident={setSelectedResident} setShowAuth={authEnabled ? triggerAuth : undefined} onOpenChat={handleOpenChat} hideLoginEntry={STATIC_SITE_MODE} />;
                  case 'story':
                    return <StoryView t={t} />;
                  case 'news':
                    const urlNewsId = location.pathname.startsWith('/news/') ? location.pathname.split('/news/')[1] : null;
                    return <NewsView t={t} initialSelectedNewsId={urlNewsId || selectedNewsId} />;
                  case 'profile':
                    return <ProfileView
                        t={t}
                        user={profileUser}
                        setUser={handleProfileUpdate}
                        setView={guardedSetView}
                      />;
                  case 'tickets':
                    return <TicketView t={t} onBuy={handlePurchase} />;
                  default:
                    return <HomeView t={t} setView={guardedSetView} setSelectedResident={setSelectedResident} setShowAuth={authEnabled ? triggerAuth : undefined} onOpenChat={handleOpenChat} hideLoginEntry={STATIC_SITE_MODE} />;
                }
              })()}
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

      {view !== 'home' && view !== 'story' && view !== 'profile' && <Footer t={t} />}

      <AnimatePresence>
        {chatLoginPromptOpen && (
          <motion.div
            className="fixed inset-0 z-[210] flex items-center justify-center p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setChatLoginPromptOpen(false)}
            />
            <motion.div
              className="relative w-full max-w-md bg-[#fdfdf9] rounded-2xl p-8 md:p-10 shadow-2xl flex flex-col items-center gap-6 text-center"
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={(event) => event.stopPropagation()}
            >
              <p style={{ color: '#df6d0a', fontSize: 16, fontWeight: 700 }}>{loginPromptText}</p>
              <button
                onClick={handleChatLogin}
                style={{ backgroundColor: '#df6d0a', color: '#fff', fontSize: 14, fontWeight: 700, padding: '8px 43px', borderRadius: 4, border: 'none' }}
                className="cursor-pointer"
              >
                登入居民系统
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AIChat
        isOpen={chatOpen}
        onToggle={setChatOpen}
        hideTrigger={view === 'home'}
        userAvatar={user?.avatar}
      />

      {authEnabled && (
        <AuthModal
          isOpen={showAuth}
          onClose={() => setShowAuth(false)}
          t={t}
          onLogin={handleLogin}
          onRegister={handleRegister}
          authMode={oauthMode || authMode === 'external' ? 'external' : 'internal'}
        />
      )}

      <ResidentModal
        resident={selectedResident}
        onClose={() => setSelectedResident(null)}
      />
    </div>
  );
};

export default App;
