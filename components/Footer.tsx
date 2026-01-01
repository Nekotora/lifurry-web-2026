import React, { useState, useEffect } from 'react';
import { Translations } from '../i18n';
import { Language } from '../types';
import { publicApi } from '../services/api';
import { safeParseJsonObject } from '../utils/safeJson';

interface FooterProps {
  t: Translations;
  lang: Language;
}

interface FooterConfig {
  authorCn?: string;
  authorEn?: string;
  authorJp?: string;
  thanksList?: string[];
}

const Footer: React.FC<FooterProps> = ({ t, lang }) => {
  const [footerConfig, setFooterConfig] = useState<FooterConfig | null>(null);

  useEffect(() => {
    const loadFooterConfig = async () => {
      try {
        const response = await publicApi.getPageConfig('footer-config');
        if (response.success && response.data?.metadata) {
          setFooterConfig(safeParseJsonObject(response.data.metadata));
        } else {
          
          
        }
      } catch (error) {
        
        if (import.meta.env.DEV) {
          console.warn('加载页脚配置失败（将使用默认值）:', error);
        }
      }
    };

    loadFooterConfig();
  }, []);

  const author = footerConfig 
    ? (lang === 'cn' ? footerConfig.authorCn : lang === 'jp' ? footerConfig.authorJp : footerConfig.authorEn) || t.footer.author
    : t.footer.author;

  const thanksList = footerConfig?.thanksList || t.footer.thanksList;

  return (
    <footer className="relative py-12 bg-emerald-950 text-white text-center border-t border-emerald-900">
      <div className="text-[11px] font-mono text-emerald-400 uppercase tracking-[1em] font-black mb-4">{t.title}</div>
      
      {thanksList && thanksList.length > 0 && (
        <div className="mb-8 px-6">
          <p className="text-emerald-600/40 text-[10px] font-bold uppercase tracking-widest mb-4">{t.footer.specialThanksTitle}</p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 max-w-2xl mx-auto">
            {thanksList.map((name, i) => (
              <span key={i} className="text-emerald-500/20 text-[10px] font-mono hover:text-emerald-400/50 transition-colors cursor-default">
                {name}
              </span>
            ))}
          </div>
        </div>
      )}

      <p className="text-emerald-400/20 font-mono text-[10px] italic tracking-[0.2em]">{author}</p>
    </footer>
  );
};

export default Footer;

