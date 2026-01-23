import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Menu, X, Settings, LogOut, ChevronDown } from 'lucide-react';
import { Language, ViewState } from '../types';
import { Translations } from '../i18n';
import LanguageToggle from './LanguageToggle';

interface NavbarProps {
  t: Translations;
  lang: Language;
  setLang: (lang: Language) => void;
  view: ViewState;
  setView: (view: ViewState) => void;
  isLoggedIn: boolean;
  setShowAuth: (show: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  isAdmin?: boolean;
  onAdminClick?: () => void;
  onLogout?: () => void;
  userName?: string;
  isHome?: boolean;
  authEnabled?: boolean;
  showAdminEntry?: boolean;
}


const Navbar: React.FC<NavbarProps> = ({
  t,
  lang,
  setLang,
  view,
  setView,
  isLoggedIn,
  setShowAuth,
  mobileMenuOpen,
  setMobileMenuOpen,
  isAdmin = false,
  onAdminClick,
  onLogout,
  userName,
  authEnabled = true,
  showAdminEntry = false,
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Nav items from the image: Home, Worldview, City Bulletin, Ticket Hall, User Center
  // Mapping these to existing views where possible, or keeping generic labels as per T
  const navItems: { id: ViewState; label: string }[] = [
    { id: 'home', label: t.nav.home }, // 首页
    { id: 'story', label: t.nav.story }, // 世界观
    { id: 'news', label: t.nav.news },   // 城中快报
    { id: 'tickets', label: t.nav.tickets }, // 票务大厅
    { id: 'profile', label: t.nav.profile }, // 个人中心
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] bg-white h-[80px] flex items-center shadow-sm">
      <div className="w-full px-6 md:px-12 flex items-center">
        {/* Left Side: Logo & Navigation */}
        <div className="flex items-center gap-12">
          {/* Logo Section */}
          <div className="flex-shrink-0 cursor-pointer" onClick={() => setView('home')}>
            <img src="/images/logo.png" alt="Lifurry Logo" className="h-12 w-auto object-contain" />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const isActive = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setView(item.id)}
                  className={`relative px-6 py-2 transition-all duration-300 rounded-md text-sm font-bold tracking-widest z-10
                        ${isActive
                      ? 'bg-[#DF6D0A] text-white shadow-md'
                      : 'text-[#5C5E48] hover:bg-stone-100'
                    }
                    `}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Menu Button - Pushed to right on mobile */}
        <div className="md:hidden ml-auto">
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-emerald-900">
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Right Side: Auth / User - Pushed to right on desktop */}
        <div className="flex items-center gap-4 ml-auto md:ml-auto">
          {/* Language Toggle Removed as requested */}

          {authEnabled ? (
            isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 px-3 py-2 bg-emerald-100 rounded-full text-emerald-800 font-bold border-2 border-emerald-200 hover:border-emerald-300 transition-colors"
                >
                  <div className="w-7 h-7 bg-emerald-200 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <span className="hidden sm:block text-xs font-bold max-w-[80px] truncate">
                    {userName || 'User'}
                  </span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {showUserMenu && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setShowUserMenu(false)}
                      />
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-xl border border-emerald-100 py-2 z-50 overflow-hidden"
                      >
                        <div className="px-4 py-2 border-b border-emerald-50">
                          <p className="font-bold text-emerald-900 truncate">{userName || 'User'}</p>
                          <p className="text-xs text-emerald-600">
                            {isAdmin ? '管理员' : '居民'}
                          </p>
                        </div>

                        <button
                          onClick={() => {
                            setView('profile');
                            setShowUserMenu(false);
                          }}
                          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-emerald-900 hover:bg-emerald-50 transition-colors"
                        >
                          <User className="w-4 h-4" />
                          个人中心
                        </button>

                        {isAdmin && (
                          <button
                            onClick={() => {
                              onAdminClick?.();
                              setShowUserMenu(false);
                            }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-emerald-900 hover:bg-emerald-50 transition-colors"
                          >
                            <Settings className="w-4 h-4" />
                            管理后台
                          </button>
                        )}

                        <div className="border-t border-emerald-50 mt-1 pt-1">
                          <button
                            onClick={() => {
                              onLogout?.();
                              setShowUserMenu(false);
                            }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <LogOut className="w-4 h-4" />
                            退出登录
                          </button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <>
                {showAdminEntry && (
                  <button
                    onClick={() => onAdminClick?.()}
                    className="hidden md:block bg-emerald-900 text-white px-6 py-2 rounded-md text-sm font-bold tracking-widest hover:bg-emerald-800 transition-all shadow-sm"
                  >
                    管理后台
                  </button>
                )}
                <button onClick={() => setShowAuth(true)} className="bg-[#5C5E48] text-white px-6 py-2 rounded-md text-sm font-bold tracking-widest hover:bg-[#4a4c3a] transition-all shadow-sm">
                  登入/注册
                </button>
              </>
            )
          ) : (
            showAdminEntry ? (
              <button
                onClick={() => onAdminClick?.()}
                className="bg-emerald-900 text-white px-6 py-2 rounded-md text-sm font-bold tracking-widest hover:bg-emerald-800 transition-all shadow-sm"
              >
                管理后台
              </button>
            ) : null
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
