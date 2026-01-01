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
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);

  const navItems: { id: ViewState; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'story', label: t.nav.story },
    { id: 'news', label: t.nav.news },
    { id: 'tickets', label: t.nav.tickets },
    { id: 'profile', label: t.nav.profile },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] bg-[#fdfdf9]/80 backdrop-blur-xl border-b border-emerald-50 h-[80px] flex items-center">
      <div className="w-full px-6 md:px-12 flex justify-between items-center">
        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <button 
              key={item.id} 
              onClick={() => setView(item.id)}
              className={`text-xs font-black tracking-[0.2em] uppercase transition-all hover:text-orange-500 relative py-2 ${view === item.id ? 'text-orange-600' : 'text-emerald-900'}`}
            >
              {item.label}
              {view === item.id && <motion.div layoutId="nav-underline" className="absolute bottom-0 left-0 w-full h-[2px] bg-orange-500" />}
            </button>
          ))}
        </div>

        <div className="md:hidden">
           <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-emerald-900">
             {mobileMenuOpen ? <X /> : <Menu />}
           </button>
        </div>

        <div className="flex items-center gap-4">
           <LanguageToggle current={lang} onChange={setLang} />
           {isLoggedIn ? (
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
             <button onClick={() => setShowAuth(true)} className="bg-emerald-900 text-white px-5 py-2 rounded-full text-[10px] font-black tracking-widest uppercase hover:bg-orange-500 transition-colors">
                {t.nav.login}
             </button>
           )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
