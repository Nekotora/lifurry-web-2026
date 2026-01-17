



import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Home, BookOpen } from 'lucide-react';
import { contentApi } from '../../services/api';
import { useToast } from '../../components/admin/ToastProvider';
import { safeParseJsonObject } from './shared/json';
import type { HeroConfig, StoryIntroConfig } from './pages/types';
import HeroConfigSection from './pages/components/HeroConfigSection';
import StoryIntroSection from './pages/components/StoryIntroSection';

const HERO_CONFIG_KEYS = ['backgroundImage'] as const;

const STORY_INTRO_KEYS = ['contentCn'] as const;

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

const PageConfigView: React.FC = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('hero');

  
  const [heroConfig, setHeroConfig] = useState<HeroConfig>({
    locationCn: '',
    locationEn: '',
    locationJp: '',
    dateCn: '',
    dateEn: '',
    dateJp: '',
    titleCn: '',
    titleEn: '',
    titleJp: '',
    subtitleCn: '',
    subtitleEn: '',
    subtitleJp: '',
    backgroundImage: '/images/banner背景.png',
  });

  
  const [storyIntroConfig, setStoryIntroConfig] = useState<StoryIntroConfig>({
    contentCn:
      '星空，一切愿望的起始之地，亦是我们的诞生之地。每当夜空中划过一颗流星，都将有 数不清的新生命在理想的幻境中诞生。这些愿望建造起层层高楼，构筑起你我的血肉。',
  });

  
  const sections = [
    { id: 'hero', label: '首页 Hero', icon: Home },
    { id: 'story', label: '关于狸想城', icon: BookOpen },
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">页面配置</h1>
          <p className="text-slate-500 mt-1">配置首页 Hero 与关于狸想城模块</p>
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

            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PageConfigView;

