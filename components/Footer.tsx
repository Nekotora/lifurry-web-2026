import React, { useState, useEffect } from 'react';
import { Translations } from '../i18n';
import { publicApi } from '../services/api';
import { safeParseJsonObject } from '../utils/safeJson';

interface FooterProps {
  t: Translations;
}

interface FooterConfig {
  authorCn?: string;
  authorEn?: string;
  authorJp?: string;
  thanksList?: string[];
}

const Footer: React.FC<FooterProps> = ({ t }) => {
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

  const author = footerConfig?.authorCn || t.footer.author;

  const thanksList = footerConfig?.thanksList || t.footer.thanksList;

  return (
    <footer className="relative py-12 bg-lifurry-orange text-white text-center border-t border-orange-700">
      <div className="text-[11px] font-mono text-white/80 uppercase tracking-[1em] font-black mb-4">{t.title}</div>

      {thanksList && thanksList.length > 0 && (
        <div className="mb-8 px-6">
          <p className="text-white/30 text-[10px] font-bold uppercase tracking-widest mb-4">{t.footer.specialThanksTitle}</p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 max-w-2xl mx-auto">
            {thanksList.map((name, i) => (
              <span key={i} className="text-white/20 text-[10px] font-mono hover:text-white/50 transition-colors cursor-default">
                {name}
              </span>
            ))}
          </div>
        </div>
      )}

      <p className="text-white/20 font-mono text-[10px] italic tracking-[0.2em]">{author}</p>

      {(t.footer.icpNumber || t.footer.policeNumber) && (
        <div className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
          {t.footer.icpNumber && (
            <a
              href={t.footer.icpLink || 'https://beian.miit.gov.cn/'}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/30 hover:text-white/60 transition-colors font-mono text-[10px] tracking-wider"
            >
              {t.footer.icpNumber}
            </a>
          )}
          {t.footer.policeNumber && (
            <a
              href={t.footer.policeLink || 'http://www.beian.gov.cn/'}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/30 hover:text-white/60 transition-colors font-mono text-[10px] tracking-wider inline-flex items-center gap-1"
            >
              <svg className="w-3 h-3 flex-shrink-0" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 0L9.8 3.2L13.6 2.4L12 6L15.2 8L12 10L13.6 13.6L9.8 12.8L8 16L6.2 12.8L2.4 13.6L4 10L0.8 8L4 6L2.4 2.4L6.2 3.2L8 0Z" />
              </svg>
              {t.footer.policeNumber}
            </a>
          )}
        </div>
      )}
    </footer>
  );
};

export default Footer;

