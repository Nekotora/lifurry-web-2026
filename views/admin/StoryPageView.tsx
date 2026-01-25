import React, { useEffect, useState } from 'react';
import { RefreshCw, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { contentApi } from '../../services/api';
import { useToast } from '../../components/admin/ToastProvider';
import { safeParseJsonObject } from './shared/json';
import type { StoryConfig, StoryIntroConfig } from './pages/types';
import StoryConfigSection from './pages/components/StoryConfigSection';
import StoryIntroSection from './pages/components/StoryIntroSection';

const STORY_PAGE_KEYS = ['blocks'] as const;
const STORY_INTRO_KEYS = ['titleCn', 'contentCn'] as const;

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

const StoryPageView: React.FC = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [introSaving, setIntroSaving] = useState(false);
  const [storyPageConfig, setStoryPageConfig] = useState<StoryConfig>({
    blocks: [],
  });
  const [storyIntroConfig, setStoryIntroConfig] = useState<StoryIntroConfig>({
    titleCn: '',
    contentCn: '',
  });

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const response = await contentApi.getContents({
        type: 'CONFIG',
        search: 'story-config',
        limit: 1,
      });
      if (response.success && response.data.items.length > 0) {
        const config = response.data.items[0];
        if (config.metadata) {
          const parsed = safeParseJsonObject(config.metadata);
          setStoryPageConfig((prev) => ({ ...prev, ...pickKeys<StoryConfig, typeof STORY_PAGE_KEYS>(parsed, STORY_PAGE_KEYS) }));
        }
      }
      const introResponse = await contentApi.getContents({
        type: 'CONFIG',
        search: 'story-page-intro-config',
        limit: 1,
      });
      if (introResponse.success && introResponse.data.items.length > 0) {
        const config = introResponse.data.items[0];
        if (config.metadata) {
          const parsed = safeParseJsonObject(config.metadata);
          setStoryIntroConfig((prev) => ({ ...prev, ...pickKeys<StoryIntroConfig, typeof STORY_INTRO_KEYS>(parsed, STORY_INTRO_KEYS) }));
        }
      } else {
        const fallbackResponse = await contentApi.getContents({
          type: 'CONFIG',
          search: 'story-intro-config',
          limit: 1,
        });
        if (fallbackResponse.success && fallbackResponse.data.items.length > 0) {
          const config = fallbackResponse.data.items[0];
          if (config.metadata) {
            const parsed = safeParseJsonObject(config.metadata);
            setStoryIntroConfig((prev) => ({ ...prev, ...pickKeys<StoryIntroConfig, typeof STORY_INTRO_KEYS>(parsed, STORY_INTRO_KEYS) }));
          }
        }
      }
    } catch (error) {
      toast.error('加载世界观配置失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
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

  const handleSave = async () => {
    setSaving(true);
    try {
      const clean = pickKeys<StoryConfig, typeof STORY_PAGE_KEYS>(storyPageConfig as any, STORY_PAGE_KEYS);
      await saveConfig('story-config', clean);
      toast.success('世界观页面内容已保存');
    } catch (error) {
      toast.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveIntro = async () => {
    setIntroSaving(true);
    try {
      const clean = pickKeys<StoryIntroConfig, typeof STORY_INTRO_KEYS>(storyIntroConfig as any, STORY_INTRO_KEYS);
      await saveConfig('story-page-intro-config', clean);
      toast.success('世界观头部内容已保存');
    } catch (error) {
      toast.error('保存失败');
    } finally {
      setIntroSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">世界观模块</h1>
          <p className="text-slate-500 mt-1">配置世界观页的模块化内容</p>
        </div>
        <button
          onClick={fetchConfig}
          disabled={loading}
          className="p-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 flex items-center justify-center">
          <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      ) : (
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm"
          >
            <StoryIntroSection
              value={storyIntroConfig}
              onChange={setStoryIntroConfig}
              saving={introSaving}
              onSave={handleSaveIntro}
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm"
          >
            <StoryConfigSection
              value={storyPageConfig}
              onChange={setStoryPageConfig}
              saving={saving}
              onSave={handleSave}
            />
          </motion.div>
        </div>
      )}

      {!loading && storyPageConfig.blocks.length === 0 && (
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <BookOpen className="w-4 h-4" />
          你可以添加文字或海报区块来构建世界观页面
        </div>
      )}
    </div>
  );
};

export default StoryPageView;
