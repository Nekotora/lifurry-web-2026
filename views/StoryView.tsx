import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, CheckCircle2 } from 'lucide-react';
import { Translations } from '../i18n';
import { normalizeImageUrl } from '../utils/urlHelper';
import { safeParseJsonObject } from '../utils/safeJson';
import { fetchPageConfig } from '../services/pageConfig';
import type { StoryBlock } from './admin/pages/types';

interface StoryViewProps {
  t: Translations;
  lang: 'cn' | 'en' | 'jp';
}


const TextBlock: React.FC<{ block: StoryBlock; lang: 'cn' | 'en' | 'jp' }> = ({ block, lang }) => {
  const title = lang === 'cn' ? block.titleCn : lang === 'en' ? block.titleEn : block.titleJp;
  const content = lang === 'cn' ? block.contentCn : lang === 'en' ? block.contentEn : block.contentJp;

  if (!title && !content) return null;

  return (
    <div className="min-h-[60vh] flex items-center justify-center py-24 px-6">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        {title && (
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-6xl font-heading font-black text-emerald-950 uppercase tracking-tighter"
          >
            {title}
          </motion.h2>
        )}
        {content && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl font-zh text-emerald-900/80 leading-loose whitespace-pre-line"
          >
            {content}
          </motion.div>
        )}
      </div>
    </div>
  );
};


const PosterBlock: React.FC<{ block: StoryBlock }> = ({ block }) => {
  if (!block.image) return null;

  return (
    <div className="w-full py-8 px-6">
             <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="max-w-7xl mx-auto"
      >
        <img
          src={normalizeImageUrl(block.image)}
          alt={block.titleCn || '世界观海报'}
          className="w-full h-auto rounded-lg shadow-2xl"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = 'https://via.placeholder.com/1200x600?text=Image+Not+Found';
          }}
        />
       </motion.div>
    </div>
  );
};

const StoryView: React.FC<StoryViewProps> = ({ t, lang }) => {
  const [blocks, setBlocks] = useState<StoryBlock[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStoryConfig = async () => {
      try {
        setLoading(true);
        const config = await fetchPageConfig<{ blocks?: StoryBlock[] }>('story-config');
        if (config?.blocks && Array.isArray(config.blocks)) {
          
          const sortedBlocks = [...config.blocks].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
          setBlocks(sortedBlocks);
        }
      } catch (error) {
        console.error('加载世界观配置失败:', error);
      } finally {
        setLoading(false);
      }
    };

    loadStoryConfig();
  }, []);

  
  const hasConfig = blocks.length > 0;

  return (
    <div className="pt-0">
      <div className="h-[40vh] flex flex-col items-center justify-center text-center px-6 sticky top-0 -z-10 opacity-40">
        <h1 className="text-[12vw] font-heading font-black text-emerald-900/20 select-none leading-none tracking-tighter">
          {t.nav.story.toUpperCase()}
        </h1>
      </div>

      <div className="relative z-10 bg-[#fdfdf9] rounded-t-[3rem] shadow-[0_-20px_60px_rgba(0,0,0,0.05)] pt-24 -mt-[20vh] border-t border-white">
        <div className="max-w-4xl mx-auto px-6 text-center mb-16">
          <h1 className="text-6xl md:text-8xl font-heading font-black text-emerald-950 mb-8">
            {t.nav.story}
          </h1>
          <p className="text-xl md:text-2xl text-emerald-900/60 font-zh leading-relaxed italic">
            {t.story.intro.content}
          </p>
          {!loading && hasConfig && (
            <div className="mt-12 animate-bounce text-orange-500 flex flex-col items-center gap-2 opacity-50">
               <span className="text-[10px] uppercase tracking-[0.3em] font-bold">Scroll to Explore</span>
               <ChevronDown />
            </div>
          )}
         </div>

        {loading ? (
          <div className="min-h-[60vh] flex items-center justify-center">
            <div className="text-emerald-900/40">加载中...</div>
          </div>
        ) : hasConfig ? (
          <div className="space-y-0">
            {blocks.map((block) => (
              <div key={block.id}>
                {block.type === 'text' ? (
                  <TextBlock block={block} lang={lang} />
                ) : block.type === 'poster' ? (
                  <PosterBlock block={block} />
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          
          <div className="min-h-[60vh] flex items-center justify-center px-6">
            <div className="max-w-4xl mx-auto text-center space-y-8">
              <p className="text-lg text-emerald-900/60">
                世界观内容正在配置中，请稍后再来查看。
              </p>
            </div>
          </div>
        )}

         <div className="h-48 flex items-center justify-center bg-[#fdfdf9]">
            <p className="text-emerald-900/30 font-mono text-sm uppercase tracking-widest flex items-center gap-2">
               <CheckCircle2 className="w-4 h-4" /> End of Archive
            </p>
         </div>
      </div>
    </div>
  );
};

export default StoryView;
