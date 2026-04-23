import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ViewState } from '../types';
import { Translations } from '../i18n';

interface MobileMenuProps {
  t: Translations;
  isOpen: boolean;
  view: ViewState;
  setView: (view: ViewState) => void;
  onClose: () => void;
  hideProfileEntry?: boolean;
}

const MobileMenu: React.FC<MobileMenuProps> = ({ t, isOpen, view, setView, onClose, hideProfileEntry = false }) => {
  const navItems: { id: ViewState; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'story', label: t.nav.story },
    { id: 'news', label: t.nav.news },
    { id: 'tickets', label: t.nav.tickets },
  ];
  if (!hideProfileEntry) {
    navItems.push({ id: 'profile', label: t.nav.profile });
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          className="fixed inset-0 z-[90] bg-[#fdfdf9] pt-24 px-8 md:hidden"
        >
           <div className="flex flex-col gap-8">
             {navItems.map((item) => (
                <button 
                  key={item.id} 
                  onClick={() => { setView(item.id); onClose(); }}
                  className={`text-2xl font-black tracking-widest uppercase text-left ${view === item.id ? 'text-orange-600' : 'text-emerald-900'}`}
                >
                  {item.label}
                </button>
             ))}
           </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MobileMenu;

