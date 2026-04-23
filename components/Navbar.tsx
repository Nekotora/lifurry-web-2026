import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Menu, X, Settings, LogOut, ChevronRight } from 'lucide-react';
import { ViewState } from '../types';
import { Translations } from '../i18n';
import { proxyAvatarUrl } from '../services/api';

interface NavbarProps {
  t: Translations;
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
  userAvatar?: string;
  isHome?: boolean;
  authEnabled?: boolean;
  showAdminEntry?: boolean;
  hideAuthEntry?: boolean;
  hideProfileEntry?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({
  t,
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
  userAvatar,
  authEnabled = true,
  showAdminEntry = false,
  hideAuthEntry = false,
  hideProfileEntry = false,
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const avatarSrc = proxyAvatarUrl(userAvatar);

  // Nav items from the image: Home, Worldview, City Bulletin, Ticket Hall, User Center
  // Mapping these to existing views where possible, or keeping generic labels as per T
  const navItems: { id: ViewState; label: string }[] = [
    { id: "home", label: t.nav.home }, // 首页
    { id: "story", label: t.nav.story }, // 世界观
    { id: "news", label: t.nav.news }, // 城中快报
    { id: "tickets", label: t.nav.tickets }, // 票务大厅
  ];
  if (!hideProfileEntry) {
    navItems.push({ id: "profile", label: t.nav.profile });
  }

  return (
    <motion.nav
      layout
      className="fixed top-0 left-0 right-0 z-[100] bg-white h-[80px] flex items-center shadow-sm"
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{
        duration: 0.4,
        ease: [0.25, 0.1, 0.25, 1],
        layout: { duration: 0.25, ease: [0.25, 0.1, 0.25, 1] },
      }}
    >
      <motion.div layout className="w-full px-6 md:px-12 flex items-center">
        {/* Left Side: Logo & Navigation */}
        <motion.div layout className="flex items-center gap-12">
          {/* Logo Section */}
          <motion.div
            layout
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="flex-shrink-0 cursor-pointer"
            onClick={() => setView("home")}
          >
            <img
              src="/images/logo.png"
              alt="Lifurry Logo"
              className="h-12 w-auto object-contain"
            />
          </motion.div>

          {/* Desktop Navigation */}
          <motion.div layout className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const isActive = view === item.id;
              return (
                <motion.button
                  key={item.id}
                  layout
                  layoutId={`nav-${item.id}`}
                  onClick={() => setView(item.id)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{
                    layout: { duration: 0.25, ease: [0.25, 0.1, 0.25, 1] },
                    scale: { duration: 0.12, ease: "easeOut" },
                  }}
                  className={`relative px-6 py-2 rounded-md text-sm font-bold tracking-widest z-10
                        ${
                          isActive
                            ? "bg-[#DF6D0A] text-white shadow-md"
                            : "text-[#5C5E48] hover:bg-stone-100"
                        }
                    `}
                >
                  {item.label}
                  {isActive && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute inset-0 bg-[#DF6D0A] rounded-md -z-10"
                      transition={{
                        duration: 0.25,
                        ease: [0.25, 0.1, 0.25, 1],
                      }}
                    />
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        </motion.div>

        {/* Mobile Menu Button - Pushed to right on mobile */}
        <motion.div layout className="md:hidden ml-auto">
          <motion.button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-emerald-900"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={mobileMenuOpen ? "close" : "menu"}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {mobileMenuOpen ? <X /> : <Menu />}
              </motion.div>
            </AnimatePresence>
          </motion.button>
        </motion.div>

        {/* Right Side: Auth / User - Pushed to right on desktop */}
        {!hideAuthEntry && (
          <motion.div
            layout
            className="flex items-center gap-4 ml-auto md:ml-auto"
          >
            {/* Language Toggle Removed as requested */}

            {authEnabled ? (
            isLoggedIn ? (
              <motion.div layout className="relative">
                {/* 圆形头像按钮 */}
                <motion.button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="w-12 h-12 rounded-full overflow-hidden border-2 border-transparent hover:border-[#df6d0a]/30 transition-colors"
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                >
                  {avatarSrc ? (
                    <img src={avatarSrc} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-[#df6d0a]/10 flex items-center justify-center">
                      <User className="w-6 h-6 text-[#df6d0a]" />
                    </div>
                  )}
                </motion.button>

                {/* 头像浮窗 */}
                <AnimatePresence>
                  {showUserMenu && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setShowUserMenu(false)}
                      />
                      <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.96 }}
                        transition={{
                          duration: 0.18,
                          ease: [0.25, 0.1, 0.25, 1],
                        }}
                        className="absolute right-0 top-full mt-2 w-[240px] bg-white rounded-2xl py-4 z-50 overflow-hidden"
                        style={{ boxShadow: '0 0 4px rgba(0,0,0,0.25)' }}
                      >
                        {/* 用户信息区 */}
                        <div className="px-4 pb-4 border-b border-[#f0f0f0]">
                          <div className="flex items-center gap-5">
                            {/* 头像 48x48 */}
                            <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                              {avatarSrc ? (
                                <img src={avatarSrc} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full bg-[#df6d0a]/10 flex items-center justify-center">
                                  <User className="w-6 h-6 text-[#df6d0a]" />
                                </div>
                              )}
                            </div>
                            {/* 用户名 + 角色 */}
                            <div className="min-w-0">
                              <p className="text-base font-medium text-[#df6d0a] truncate">
                                {userName || "User"}
                              </p>
                              <p className="text-xs text-[#202020]">
                                {isAdmin ? "管理员" : "居民"}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* 按钮区 */}
                        <div className="flex flex-col gap-2 pt-2">
                          {/* 个人中心 */}
                          <motion.button
                            onClick={() => {
                              setView("profile");
                              setShowUserMenu(false);
                            }}
                            className="w-full flex items-center gap-2 px-6 py-2 text-sm font-medium text-[#202020] hover:bg-[#f0f0f0] transition-colors"
                          >
                            <User className="w-5 h-5" />
                            <span className="flex-1 text-left">个人中心</span>
                            <ChevronRight className="w-5 h-5" />
                          </motion.button>

                          {/* 管理后台 */}
                          {isAdmin && showAdminEntry && (
                            <motion.button
                              onClick={() => {
                                onAdminClick?.();
                                setShowUserMenu(false);
                              }}
                              className="w-full flex items-center gap-2 px-6 py-2 text-sm font-medium text-[#202020] hover:bg-[#f0f0f0] transition-colors"
                            >
                              <Settings className="w-5 h-5" />
                              <span className="flex-1 text-left">管理后台</span>
                              <ChevronRight className="w-5 h-5" />
                            </motion.button>
                          )}

                          {/* 退出登录 */}
                          <motion.button
                            onClick={() => {
                              onLogout?.();
                              setShowUserMenu(false);
                            }}
                            className="w-full flex items-center gap-2 px-6 py-2 text-sm font-medium text-[#202020] hover:bg-[#f0f0f0] transition-colors"
                          >
                            <LogOut className="w-5 h-5" />
                            <span className="flex-1 text-left">退出登录</span>
                          </motion.button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              <>
                {showAdminEntry && (
                  <motion.button
                    layout
                    onClick={() => onAdminClick?.()}
                    className="hidden md:block bg-emerald-900 text-white px-6 py-2 rounded-md text-sm font-bold tracking-widest hover:bg-emerald-800 transition-all shadow-sm"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                  >
                    管理后台
                  </motion.button>
                )}
                <motion.button
                  layout
                  onClick={() => setShowAuth(true)}
                  className="bg-[#5C5E48] text-white px-6 py-2 rounded-md text-sm font-bold tracking-widest hover:bg-[#4a4c3a] transition-all shadow-sm"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                >
                  登入/注册
                </motion.button>
              </>
            )
            ) : (
            /* authEnabled=false 本地预览模式：显示模拟登录态 */
            <motion.div layout className="relative">
              <motion.button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="w-12 h-12 rounded-full overflow-hidden border-2 border-transparent hover:border-[#df6d0a]/30 transition-colors"
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
              >
                <div className="w-full h-full bg-[#df6d0a]/10 flex items-center justify-center">
                  <User className="w-6 h-6 text-[#df6d0a]" />
                </div>
              </motion.button>

              <AnimatePresence>
                {showUserMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowUserMenu(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.96 }}
                      transition={{
                        duration: 0.18,
                        ease: [0.25, 0.1, 0.25, 1],
                      }}
                      className="absolute right-0 top-full mt-2 w-[240px] bg-white rounded-2xl py-4 z-50 overflow-hidden"
                      style={{ boxShadow: '0 0 4px rgba(0,0,0,0.25)' }}
                    >
                      <div className="px-4 pb-4 border-b border-[#f0f0f0]">
                        <div className="flex items-center gap-5">
                          <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-[#df6d0a]/10 flex items-center justify-center">
                            <User className="w-6 h-6 text-[#df6d0a]" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-base font-medium text-[#df6d0a] truncate">
                              {userName || "Preview"}
                            </p>
                            <p className="text-xs text-[#202020]">居民</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 pt-2">
                        <motion.button
                          onClick={() => {
                            setView("profile");
                            setShowUserMenu(false);
                          }}
                          className="w-full flex items-center gap-2 px-6 py-2 text-sm font-medium text-[#202020] hover:bg-[#f0f0f0] transition-colors"
                        >
                          <User className="w-5 h-5" />
                          <span className="flex-1 text-left">个人中心</span>
                          <ChevronRight className="w-5 h-5" />
                        </motion.button>
                        <motion.button
                          onClick={() => setShowUserMenu(false)}
                          className="w-full flex items-center gap-2 px-6 py-2 text-sm font-medium text-[#202020] hover:bg-[#f0f0f0] transition-colors"
                        >
                          <LogOut className="w-5 h-5" />
                          <span className="flex-1 text-left">退出登录</span>
                        </motion.button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </motion.div>
            )}
          </motion.div>
        )}
      </motion.div>
    </motion.nav>
  );
};

export default Navbar;
