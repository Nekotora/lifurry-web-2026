import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import FluidBackground from './components/FluidBackground';
import AIChat from './components/AIChat';
import Navbar from './components/Navbar';
import MobileMenu from './components/MobileMenu';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import ResidentModal from './components/ResidentModal';
import { SmoothScrollWrapper } from './components/SmoothScrollWrapper';
import { EnhancedLoadingScreen } from './components/LoadingAndTransitions';
import { DecorationLayer } from './components/AdvancedDecorations';
import { HomeView, StoryView, NewsView, TicketView, ProfileView } from './views';
import { ViewState, Language, Resident } from './types';
import { translations } from './i18n';
import { authApi, User } from './services/api';

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('cn');
  const [view, setView] = useState<ViewState>('home');
  const [showAuth, setShowAuth] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedResident, setSelectedResident] = useState<Resident | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);

  const t = translations[lang];

  useEffect(() => {
    const checkAuth = async () => {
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
  }, []);

  const isLoggedIn = !!user;
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  const adminUrl = (import.meta as any).env?.VITE_ADMIN_URL || 'http://localhost:7001';

  const handleLogin = async (identifier: string, password: string) => {
    const response = await authApi.login(identifier, password);
    if (response.success && response.data) {
      setUser(response.data.user);
      return true;
    }
    throw new Error(response.error || '登录失败');
  };

  const handleRegister = async (data: { phone: string; password: string; name: string }) => {
    const response = await authApi.register(data);
    if (response.success && response.data) {
      setUser(response.data.user);
      return true;
    }
    throw new Error(response.error || '注册失败');
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
    }
  };

  const handlePurchase = () => {
    if (!isLoggedIn) {
      setShowAuth(true);
    } else {
      setView('profile');
    }
  };



  if (isLoading) {
    return <EnhancedLoadingScreen isLoading={isLoading} message="正在加载魔法世界..." />;
  }

  return (
    <SmoothScrollWrapper>
      <DecorationLayer
        effects={['particles', 'orbs']}
        theme="mixed"
        intensity="light"
        className="relative min-h-screen text-emerald-950 selection:bg-orange-100 selection:text-orange-900 bg-[#fdfdf9] overflow-x-hidden"
      >
        <FluidBackground />

      <Navbar
        t={t}
        lang={lang}
        setLang={setLang}
        view={view}
        setView={setView}
        isLoggedIn={isLoggedIn}
        setShowAuth={setShowAuth}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        isAdmin={isAdmin}
        onAdminClick={() => window.open(adminUrl, '_blank', 'noopener,noreferrer')}
        onLogout={handleLogout}
        userName={user?.name}
        isHome={view === 'home'}
      />

      <MobileMenu
        t={t}
        isOpen={mobileMenuOpen}
        view={view}
        setView={setView}
        onClose={() => setMobileMenuOpen(false)}
      />

      <main className={`min-h-screen transition-all duration-500 ${view === 'home' ? '' : 'pt-[80px]'}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: {
                duration: 0.6,
                ease: [0.25, 0.46, 0.45, 0.94], // Custom cubic-bezier for smooth motion
                opacity: { duration: 0.4 },
                y: { duration: 0.5 },
                scale: { duration: 0.6, delay: 0.1 }
              }
            }}
            exit={{
              opacity: 0,
              y: -15,
              scale: 1.02,
              transition: {
                duration: 0.4,
                ease: [0.55, 0.055, 0.675, 0.19], // Smooth exit
                opacity: { duration: 0.3 },
                y: { duration: 0.4 },
                scale: { duration: 0.3 }
              }
            }}
          >
            {(() => {
              switch (view) {
                case 'home':
                  return <HomeView t={t} lang={lang} setView={setView} setSelectedResident={setSelectedResident} setShowAuth={setShowAuth} onOpenChat={() => setChatOpen(true)} />;
                case 'story':
                  return <StoryView t={t} lang={lang} />;
                case 'news':
                  return <NewsView t={t} />;
                case 'profile':
                  return isLoggedIn && user
                    ? <ProfileView
                      t={t}
                      user={{ name: user.name, race: user.race || 'Human', bio: user.bio || '' }}
                      setUser={(u) => setUser(prev => prev ? { ...prev, ...u } : null)}
                      setView={setView}
                    />
                    : (
                      <div className="h-screen flex items-center justify-center flex-col gap-6">
                        <p className="text-emerald-900/50 font-zh">
                          {lang === 'cn' ? '请先登录查看居民档案' : lang === 'jp' ? 'ログインして住民ファイルを確認してください' : 'Please login to view resident files'}
                        </p>
                        <button
                          onClick={() => setShowAuth(true)}
                          className="bg-emerald-900 text-white px-8 py-4 rounded-full font-black tracking-widest shadow-xl"
                        >
                          {t.nav.login}
                        </button>
                      </div>
                    );
                case 'tickets':
                  return <TicketView t={t} onBuy={handlePurchase} />;
                default:
                  return <HomeView t={t} lang={lang} setView={setView} setSelectedResident={setSelectedResident} setShowAuth={setShowAuth} onOpenChat={() => setChatOpen(true)} />;
              }
            })()}
          </motion.div>
        </AnimatePresence>
      </main>

      {view !== 'home' && <Footer t={t} lang={lang} />}

      <AIChat
        lang={lang}
        isOpen={chatOpen}
        onToggle={setChatOpen}
        hideTrigger={view === 'home'}
      />

      <AuthModal
        isOpen={showAuth}
        onClose={() => setShowAuth(false)}
        t={t}
        lang={lang}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />

      <ResidentModal
        resident={selectedResident}
        lang={lang}
        onClose={() => setSelectedResident(null)}
      />
      </DecorationLayer>
    </SmoothScrollWrapper>
  );
};

export default App;
