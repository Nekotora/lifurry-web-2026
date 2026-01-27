import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, CheckCircle2 } from 'lucide-react';
import { Translations } from '../i18n';
import { fetchPageConfig } from '../services/pageConfig';
import type { StoryBlock, StoryIntroConfig } from './admin/pages/types';

interface StoryViewProps {
  t: Translations;
}


const BlockHeader: React.FC<{ index: number; label?: string }> = ({ index, label = 'SYSTEM.WORLD' }) => (
  <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.35em] text-lifurry-gold">
    <span className="h-px w-10 bg-lifurry-gold/70" />
    <span className="font-mono">{label}</span>
    <span className="text-lifurry-black/40 font-mono">#{String(index + 1).padStart(2, '0')}</span>
  </div>
);

const TextBlock: React.FC<{ block: StoryBlock; index: number }> = ({ block, index }) => {
  const title = block.titleCn;
  const content = block.contentCn;

  if (!title && !content) return null;

  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="max-w-6xl mx-auto px-6 space-y-6">
        <BlockHeader index={index} />
        {title && (
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-heading font-black text-lifurry-black tracking-tight"
          >
            {title}
          </motion.h2>
        )}
        {content && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="text-base md:text-lg text-lifurry-dark/70 leading-relaxed whitespace-pre-line max-w-4xl"
          >
            {content}
          </motion.div>
        )}
      </div>
    </section>
  );
};


const StoryView: React.FC<StoryViewProps> = ({ t: _t }) => {
  const [blocks, setBlocks] = useState<StoryBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [introConfig, setIntroConfig] = useState<StoryIntroConfig | null>(null);
  const [introReady, setIntroReady] = useState(false);

  useEffect(() => {
    const loadStoryConfig = async () => {
      try {
        setLoading(true);
        const [storyConfig, pageIntro, fallbackIntro] = await Promise.all([
          fetchPageConfig<{ blocks?: StoryBlock[] }>('story-config'),
          fetchPageConfig<StoryIntroConfig>('story-page-intro-config'),
          fetchPageConfig<StoryIntroConfig>('story-intro-config'),
        ]);
        if (storyConfig?.blocks && Array.isArray(storyConfig.blocks)) {
          const sortedBlocks = [...storyConfig.blocks].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
          setBlocks(sortedBlocks);
        }
        if (pageIntro || fallbackIntro) {
          setIntroConfig(pageIntro || fallbackIntro);
        }
      } catch (error) {
        console.error('加载世界观配置失败:', error);
      } finally {
        setIntroReady(true);
        setLoading(false);
      }
    };

    loadStoryConfig();
  }, []);

  
  const hasConfig = blocks.length > 0;
  const introTitle = introReady ? introConfig?.titleCn || '' : '';
  const introContent = introReady ? introConfig?.contentCn || '' : '';
  const hasIntroTitle = !!introTitle?.trim();
  const hasIntroContent = !!introContent?.trim();
  const introVisual = '/images/主页2主体.png';
  const characterVisual = '/images/云狸 1.png';
  const accentVisual = '/images/主页2主体右下.png';

  if (loading || !introReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-lifurry-dark/60 text-sm font-mono tracking-[0.3em] uppercase">Loading</div>
      </div>
    );
  }

  return (
    <div className="pt-0 bg-white">
      <section className="relative w-full overflow-hidden bg-white">
        <div className="max-w-6xl mx-auto px-6 py-16 md:py-24">
          <div className="flex flex-col md:flex-row items-center gap-10 md:gap-16">
            <div className="w-full md:w-1/2 space-y-6">
              <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.35em] text-lifurry-gold">
                <span className="h-px w-10 bg-lifurry-gold/70" />
                <span className="font-mono">SYSTEM.WORLD</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-heading font-black text-lifurry-black tracking-tight">
                {hasIntroTitle ? introTitle : '请在后台配置世界观标题'}
              </h1>
              <p className="text-base md:text-lg text-lifurry-dark/70 leading-relaxed whitespace-pre-line">
                {hasIntroContent ? introContent : '请在后台配置世界观简介内容'}
              </p>
              {!loading && hasConfig && (
                <div className="flex items-center gap-2 text-lifurry-orange/80 text-xs uppercase tracking-[0.3em] font-bold">
                  Scroll
                  <ChevronDown className="w-4 h-4" />
                </div>
              )}
            </div>
            <div className="w-full md:w-1/2">
              <div className="relative w-full max-w-[520px] mx-auto aspect-[4/3]">
                <img
                  src={introVisual}
                  alt={introTitle}
                  className="absolute inset-0 w-full h-full object-contain"
                />
                <img
                  src={accentVisual}
                  alt=""
                  className="absolute w-[38%] right-[6%] bottom-[8%] object-contain opacity-90"
                />
                <img
                  src={characterVisual}
                  alt="云狸"
                  className="absolute w-[62%] left-[8%] bottom-[8%] object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.15)]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="min-h-[50vh] flex items-center justify-center">
          <div className="text-lifurry-dark/50">加载中...</div>
        </div>
      ) : hasConfig ? (
        <div className="space-y-0">
              {blocks.map((block, index) => (
                <div key={block.id}>
                  <TextBlock block={block} index={index} />
                </div>
              ))}
        </div>
      ) : (
        <div className="min-h-[50vh] flex items-center justify-center px-6 bg-white">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <p className="text-sm uppercase tracking-[0.4em] text-lifurry-gold/70">System.World</p>
            <p className="text-lg text-lifurry-dark/60">
              世界观内容正在配置中，请稍后再来查看。
            </p>
          </div>
        </div>
      )}

      <div className="h-40 flex items-center justify-center bg-white">
        <p className="text-lifurry-dark/40 font-mono text-sm uppercase tracking-widest flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> End of Archive
        </p>
      </div>
    </div>
  );
};

export default StoryView;
