import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Menu, X, Settings, LogOut, ChevronDown } from "lucide-react";
import { Language, ViewState } from "../types";
import { Translations } from "../i18n";
import LanguageToggle from "./LanguageToggle";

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
  hideHeader?: boolean;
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
  hideHeader = false,
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Nav items from the image: Home, Worldview, City Bulletin, Ticket Hall, User Center
  // Mapping these to existing views where possible, or keeping generic labels as per T
  const navItems: { id: ViewState; label: string }[] = [
    { id: "home", label: t.nav.home }, // 首页
    { id: "story", label: t.nav.story }, // 世界观
    { id: "news", label: t.nav.news }, // 城中快报
    { id: "tickets", label: t.nav.tickets }, // 票务大厅
    { id: "profile", label: t.nav.profile }, // 个人中心
  ];

  return (
    <motion.nav
      layout
      className={`fixed top-0 left-0 right-0 z-[100] bg-transparent h-[80px] flex items-center ${view != "home" ? "shadow-sm bg-white" : ""}`}
      initial={{ y: -100, opacity: 0 }}
      animate={{
        y: hideHeader ? -100 : 0,
        opacity: hideHeader ? 0 : 1,
      }}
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
        <motion.div
          layout
          className="flex items-center gap-4 ml-auto md:ml-auto"
        >
          {/* Language Toggle Removed as requested */}

          {authEnabled ? (
            isLoggedIn ? (
              <motion.div layout className="relative">
                <motion.button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 px-3 py-2 bg-emerald-100 rounded-full text-emerald-800 font-bold border-2 border-emerald-200 hover:border-emerald-300 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                >
                  <motion.div
                    className="w-7 h-7 bg-emerald-200 rounded-full flex items-center justify-center"
                    whileHover={{ rotate: 180 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  >
                    <User className="w-4 h-4" />
                  </motion.div>
                  <span className="hidden sm:block text-xs font-bold max-w-[80px] truncate">
                    {userName || "User"}
                  </span>
                  <motion.div
                    animate={{ rotate: showUserMenu ? 180 : 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </motion.div>
                </motion.button>

                <AnimatePresence>
                  {showUserMenu && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setShowUserMenu(false)}
                      />
                      <motion.div
                        layout
                        initial={{ opacity: 0, y: -8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.96 }}
                        transition={{
                          duration: 0.18,
                          ease: [0.25, 0.1, 0.25, 1],
                        }}
                        className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-xl border border-emerald-100 py-2 z-50 overflow-hidden"
                      >
                        <div className="px-4 py-2 border-b border-emerald-50">
                          <p className="font-bold text-emerald-900 truncate">
                            {userName || "User"}
                          </p>
                          <p className="text-xs text-emerald-600">
                            {isAdmin ? "管理员" : "居民"}
                          </p>
                        </div>

                        <motion.button
                          onClick={() => {
                            setView("profile");
                            setShowUserMenu(false);
                          }}
                          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-emerald-900 hover:bg-emerald-50 transition-colors"
                          whileHover={{ x: 3 }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ duration: 0.15, ease: "easeOut" }}
                        >
                          <User className="w-4 h-4" />
                          个人中心
                        </motion.button>

                        {isAdmin && (
                          <motion.button
                            onClick={() => {
                              onAdminClick?.();
                              setShowUserMenu(false);
                            }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-emerald-900 hover:bg-emerald-50 transition-colors"
                            whileHover={{ x: 3 }}
                            whileTap={{ scale: 0.98 }}
                            transition={{ duration: 0.15, ease: "easeOut" }}
                          >
                            <Settings className="w-4 h-4" />
                            管理后台
                          </motion.button>
                        )}

                        <div className="border-t border-emerald-50 mt-1 pt-1">
                          <motion.button
                            onClick={() => {
                              onLogout?.();
                              setShowUserMenu(false);
                            }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                            whileHover={{ x: 3 }}
                            whileTap={{ scale: 0.98 }}
                            transition={{ duration: 0.15, ease: "easeOut" }}
                          >
                            <LogOut className="w-4 h-4" />
                            退出登录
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
          ) : showAdminEntry ? (
            <motion.button
              layout
              onClick={() => onAdminClick?.()}
              className="bg-emerald-900 text-white px-6 py-2 rounded-md text-sm font-bold tracking-widest hover:bg-emerald-800 transition-all shadow-sm"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
            >
              管理后台
            </motion.button>
          ) : null}
        </motion.div>
      </motion.div>
    </motion.nav>
  );
};

export default Navbar;
