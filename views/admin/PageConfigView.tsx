



import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  RefreshCw,
  Home,
  BookOpen,
  Heart,
  FileText,
} from 'lucide-react';
import { contentApi } from '../../services/api';
import { useToast } from '../../components/admin/ToastProvider';
import { safeParseJsonObject } from './shared/json';
import type { FooterConfig, HeroConfig, StoryIntroConfig, StoryConfig } from './pages/types';
import HeroConfigSection from './pages/components/HeroConfigSection';
import StoryIntroSection from './pages/components/StoryIntroSection';
import StoryConfigSection from './pages/components/StoryConfigSection';
import FooterSection from './pages/components/FooterSection';

const HERO_CONFIG_KEYS = [
  'locationCn',
  'locationEn',
  'locationJp',
  'dateCn',
  'dateEn',
  'dateJp',
  'titleCn',
  'titleEn',
  'titleJp',
  'subtitleCn',
  'subtitleEn',
  'subtitleJp',
  'backgroundImage',
] as const;

const STORY_INTRO_KEYS = [
  'titleCn',
  'titleEn',
  'titleJp',
  'contentCn',
  'contentEn',
  'contentJp',
  'image',
] as const;

const FOOTER_KEYS = ['authorCn', 'authorEn', 'authorJp', 'thanksList'] as const;

function pickKeys<T extends Record<string, any>, K extends readonly (keyof T)[]>(
  obj: Record<string, any>,
  keys: K
): Pick<T, K[number]> {
  const out: Record<string, any> = {};
  keys.forEach((k) => {
    if (obj[k as string] !== undefined) out[k as string] = obj[k as string];
  });
  return out as Pick<T, K[number]>;
}

function normalizeFooterConfig(input: Record<string, any>): Partial<FooterConfig> {
  const picked = pickKeys<FooterConfig, typeof FOOTER_KEYS>(input, FOOTER_KEYS);
  return {
    ...picked,
    thanksList: Array.isArray(picked.thanksList) ? picked.thanksList.filter((x) => typeof x === 'string') : [],
  };
}

const PageConfigView: React.FC = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('hero');

  
  const [heroConfig, setHeroConfig] = useState<HeroConfig>({
    locationCn: '2025接触季 · 上海',
    locationEn: 'Encounter Season 2025 · Shanghai',
    locationJp: '2025接触シーズン · 上海',
    dateCn: '5月1日 - 5月4日 (四天三夜)',
    dateEn: 'May 1-4 (4 Days)',
    dateJp: '5月1日〜4日（4日間）',
    titleCn: '狸想城',
    titleEn: 'LIFURRY',
    titleJp: '狸想城',
    subtitleCn: '一起走向那次遇见。',
    subtitleEn: 'Walking towards that encounter together.',
    subtitleJp: 'あの出会いへ、一緒に歩もう。',
    backgroundImage: 'resource/lifurry-main.jpg',
  });

  
  const [storyIntroConfig, setStoryIntroConfig] = useState<StoryIntroConfig>({
    titleCn: '关于狸想城',
    titleEn: 'About Lifurry',
    titleJp: '狸想城について',
    contentCn: '狸想城是一座只存在于"印象"中的城市。在人类都市中，少有人知道它的存在。它基于"愿望力量"构建，起初只是虚空孤岛，随着梦想的汇聚而逐渐清晰。',
    contentEn: 'Lifurry is a city that exists only in "impressions". Few know of its existence in the human world. Built on "wish power", it began as a void island, gradually becoming clearer as dreams converge.',
    contentJp: '狸想城は「印象」の中にのみ存在する都市です。人間世界ではその存在を知る者は少ない。「願いの力」によって構築され、最初は虚空の孤島でしたが、夢が集まるにつれて徐々に明確になりました。',
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200',
  });

  
  const [footerConfig, setFooterConfig] = useState<FooterConfig>({
    authorCn: '狸想城委员会 · 艺术部策划',
    authorEn: 'Lifurry Committee · Art Department',
    authorJp: '狸想城委員会 · アート部企画',
    thanksList: [],
  });

  
  const [storyConfig, setStoryConfig] = useState<StoryConfig>({
    blocks: [],
  });

  const sections = [
    { id: 'hero', label: '首页 Hero', icon: Home },
    { id: 'story', label: '世界观简介', icon: BookOpen },
    { id: 'story-page', label: '世界观页面', icon: FileText },
    { id: 'footer', label: '页脚配置', icon: Heart },
  ];

  
  const fetchConfigs = async () => {
    setLoading(true);
    try {
      
      const heroResponse = await contentApi.getContents({
        type: 'CONFIG',
        search: 'hero-config',
        limit: 1,
      });
      if (heroResponse.success && heroResponse.data.items.length > 0) {
        const config = heroResponse.data.items[0];
        if (config.metadata) {
          const parsed = safeParseJsonObject(config.metadata);
          setHeroConfig((prev) => ({ ...prev, ...pickKeys<HeroConfig, typeof HERO_CONFIG_KEYS>(parsed, HERO_CONFIG_KEYS) }));
        }
      }

      
      const storyResponse = await contentApi.getContents({
        type: 'CONFIG',
        search: 'story-intro-config',
        limit: 1,
      });
      if (storyResponse.success && storyResponse.data.items.length > 0) {
        const config = storyResponse.data.items[0];
        if (config.metadata) {
          const parsed = safeParseJsonObject(config.metadata);
          setStoryIntroConfig((prev) => ({ ...prev, ...pickKeys<StoryIntroConfig, typeof STORY_INTRO_KEYS>(parsed, STORY_INTRO_KEYS) }));
        }
      }

      
      const storyPageResponse = await contentApi.getContents({
        type: 'CONFIG',
        search: 'story-config',
        limit: 1,
      });
      if (storyPageResponse.success && storyPageResponse.data.items.length > 0) {
        const config = storyPageResponse.data.items[0];
        if (config.metadata) {
          const parsed = safeParseJsonObject(config.metadata);
          if (parsed && parsed.blocks) {
            setStoryConfig({ blocks: parsed.blocks });
          }
        }
      }

      
      const footerResponse = await contentApi.getContents({
        type: 'CONFIG',
        search: 'footer-config',
        limit: 1,
      });
      if (footerResponse.success && footerResponse.data.items.length > 0) {
        const config = footerResponse.data.items[0];
        if (config.metadata) {
          const parsed = safeParseJsonObject(config.metadata);
          setFooterConfig((prev) => ({ ...prev, ...normalizeFooterConfig(parsed) }));
        }
      } else {
        
        try {
          const defaultFooterConfig = {
            authorCn: '狸想城委员会 · 艺术部策划',
            authorEn: 'Lifurry Committee · Art Department',
            authorJp: '狸想城委員会 · アート部企画',
            thanksList: [],
          };
          await contentApi.createContent({
            type: 'CONFIG',
            slug: 'footer-config',
            titleCn: '页脚配置',
            status: 'PUBLISHED',
            metadata: JSON.stringify(defaultFooterConfig),
          });
          setFooterConfig((prev) => ({ ...prev, ...defaultFooterConfig }));
        } catch (error) {
          
        }
      }
    } catch (error) {
      toast.error('加载配置失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfigs();
  }, []);

  
  const saveConfig = async (slug: string, data: unknown) => {
    const response = await contentApi.getContents({
      type: 'CONFIG',
      search: slug,
      limit: 1,
    });

    const configData = {
      type: 'CONFIG' as const,
      slug,
      titleCn: slug,
      metadata: JSON.stringify(data),
      status: 'PUBLISHED' as const,
    };

    if (response.success && response.data.items.length > 0) {
      
      await contentApi.updateContent(response.data.items[0].id, {
        ...configData,
        status: 'PUBLISHED',
      });
    } else {
      await contentApi.createContent(configData);
    }
  };

  const handleSaveHero = async () => {
    setSaving(true);
    try {
      const clean = pickKeys<HeroConfig, typeof HERO_CONFIG_KEYS>(heroConfig as any, HERO_CONFIG_KEYS);
      await saveConfig('hero-config', clean);
      toast.success('Hero 配置已保存');
    } catch (error) {
      toast.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveStory = async () => {
    setSaving(true);
    try {
      const clean = pickKeys<StoryIntroConfig, typeof STORY_INTRO_KEYS>(storyIntroConfig as any, STORY_INTRO_KEYS);
      await saveConfig('story-intro-config', clean);
      toast.success('世界观配置已保存');
    } catch (error) {
      toast.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveStoryPage = async () => {
    setSaving(true);
    try {
      await saveConfig('story-config', storyConfig);
      toast.success('世界观页面配置已保存');
    } catch (error) {
      toast.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveFooter = async () => {
    setSaving(true);
    try {
      const clean = normalizeFooterConfig(footerConfig as any);
      await saveConfig('footer-config', clean);
      toast.success('页脚配置已保存');
    } catch (error) {
      toast.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">页面配置</h1>
          <p className="text-slate-500 mt-1">配置前台首页、世界观模块以及全站页脚</p>
        </div>
        <button
          onClick={fetchConfigs}
          disabled={loading}
          className="p-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="flex gap-6">
        <div className="w-64 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-2">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                  activeSection === section.id
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <section.icon className="w-5 h-5" />
                <span className="font-medium">{section.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1">
          {loading ? (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 flex items-center justify-center">
              <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
            </div>
          ) : (
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm"
            >
              {activeSection === 'hero' && (
                <HeroConfigSection value={heroConfig} onChange={setHeroConfig} saving={saving} onSave={handleSaveHero} />
              )}

              {activeSection === 'story' && (
                <StoryIntroSection
                  value={storyIntroConfig}
                  onChange={setStoryIntroConfig}
                  saving={saving}
                  onSave={handleSaveStory}
                />
              )}

              {activeSection === 'story-page' && (
                <StoryConfigSection
                  value={storyConfig}
                  onChange={setStoryConfig}
                  saving={saving}
                  onSave={handleSaveStoryPage}
                />
              )}

              {activeSection === 'footer' && (
                <FooterSection value={footerConfig} onChange={setFooterConfig} saving={saving} onSave={handleSaveFooter} />
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PageConfigView;

