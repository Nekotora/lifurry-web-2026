import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Wind, ExternalLink } from 'lucide-react';
import { Language, Resident } from '../types';

interface ResidentModalProps {
  resident: Resident | null;
  lang: Language;
  onClose: () => void;
}

const ResidentModal: React.FC<ResidentModalProps> = ({ resident, lang, onClose }) => {
  return (
    <AnimatePresence>
      {resident && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-emerald-950/95 backdrop-blur-3xl"
        >
          <motion.div
            initial={{ scale: 0.95, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl bg-[#fdfdf9] border-[12px] md:border-[16px] border-white overflow-hidden flex flex-col md:flex-row shadow-2xl rounded-[4rem]"
          >
            <button onClick={onClose} className="absolute top-8 right-8 z-[210] p-5 bg-orange-50 rounded-full text-orange-600 hover:bg-orange-500 hover:text-white transition-all shadow-lg group">
              <X className="group-hover:rotate-90 transition-transform" />
            </button>
            <div className="w-full md:w-1/2 h-[400px] md:h-auto relative overflow-hidden">
              <img 
                src={(() => {
                  if (!resident.image) return '';
                  
                  const decoded = resident.image
                    .replace(/&\/#x2F;/g, '//') 
                    .replace(/&#x2F;/g, '/')
                    .replace(/&#x27;/g, "'")
                    .replace(/&quot;/g, '"')
                    .replace(/&lt;/g, '<')
                    .replace(/&gt;/g, '>')
                    .replace(/&amp;/g, '&');
                  
                  return decoded.startsWith('http') || decoded.startsWith('/') 
                    ? decoded 
                    : `/${decoded}`;
                })()} 
                alt={resident.name[lang]} 
                className="absolute inset-0 w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = 'https://images.unsplash.com/photo-1542353436-312f0e1f67ff?w=800&q=80';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#fdfdf9] via-transparent to-transparent md:bg-gradient-to-r" />
            </div>
            <div className="w-full md:w-1/2 p-10 md:p-20 flex flex-col justify-center">
                <div className="flex items-center gap-6 text-orange-500 mb-10">
                   <Wind className="w-10 h-10 animate-pulse" />
                   <span className="font-mono text-[10px] uppercase tracking-[0.8em] font-black">{resident.category[lang]}</span>
                </div>
                <h3 className="text-5xl md:text-[clamp(3rem,6vw,6rem)] font-heading font-black uppercase mb-6 text-emerald-950 leading-[0.85] tracking-tighter italic">{resident.name[lang]}</h3>
                <p className="text-lg md:text-2xl text-orange-500 font-black tracking-[0.3em] uppercase mb-12">{resident.role[lang]}</p>
                <p className="text-emerald-950/70 leading-relaxed text-lg md:text-xl font-light mb-16 border-l-[6px] border-orange-200 pl-10 italic font-zh">
                  {resident.description[lang]}
                </p>
                
                {resident.bilibili && (
                  <a 
                    href={resident.bilibili} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between bg-emerald-900 text-white px-12 py-6 rounded-full font-black tracking-[0.3em] uppercase transition-all duration-700 hover:bg-orange-500 w-fit shadow-lg"
                  >
                    <span className="text-xs font-heading">{lang === 'cn' ? '回应召唤' : lang === 'jp' ? '呼びかけに応える' : 'RESPOND'}</span>
                    <ExternalLink className="ml-8 w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </a>
                )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ResidentModal;

