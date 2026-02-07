import React, { useEffect, useState } from 'react';
import { RefreshCw, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { contentApi } from '../../services/api';
import { useToast } from '../../components/admin/ToastProvider';
import { safeParseJsonObject } from './shared/json';
import type { WorldviewTabsConfig } from './pages/types';
import { getDefaultWorldviewConfig, WORLDVIEW_TABS_KEYS } from './pages/types';
import WorldviewTabsSection from './pages/components/WorldviewTabsSection';

const StoryPageView: React.FC = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [worldviewConfig, setWorldviewConfig] = useState<WorldviewTabsConfig>(
    getDefaultWorldviewConfig()
  );

  const fetchConfig = async () => {
    setLoading(true);
    try {
      // 获取世界观标签页配置
      const response = await contentApi.getContents({
        type: 'CONFIG',
        search: 'worldview-tabs-config',
        limit: 1,
      });

      if (response.success && response.data.items.length > 0) {
        const config = response.data.items[0];
        if (config.metadata) {
          const parsed = safeParseJsonObject(config.metadata);
          // 合并默认值，确保新增的字段也有初始值
          const defaultConfig = getDefaultWorldviewConfig();
          setWorldviewConfig({
            ...defaultConfig,
            ...parsed,
            // 深度合并各个标签页配置
            intro: { ...defaultConfig.intro, ...parsed.intro },
            idealCity: { ...defaultConfig.idealCity, ...parsed.idealCity },
            meteorShower: { ...defaultConfig.meteorShower, ...parsed.meteorShower },
            resident: { ...defaultConfig.resident, ...parsed.resident },
            passport: { ...defaultConfig.passport, ...parsed.passport },
            geography: { ...defaultConfig.geography, ...parsed.geography },
          });
        }
      } else {
        // 尝试从旧的配置格式迁移数据
        await migrateOldConfig();
      }
    } catch (error) {
      console.error('加载世界观配置失败:', error);
      toast.error('加载世界观配置失败');
    } finally {
      setLoading(false);
    }
  };

  // 迁移旧配置格式
  const migrateOldConfig = async () => {
    try {
      // 尝试获取旧的 story-page-intro-config
      const introResponse = await contentApi.getContents({
        type: 'CONFIG',
        search: 'story-page-intro-config',
        limit: 1,
      });

      const defaultConfig = getDefaultWorldviewConfig();

      if (introResponse.success && introResponse.data.items.length > 0) {
        const introConfig = introResponse.data.items[0];
        if (introConfig.metadata) {
          const parsed = safeParseJsonObject(introConfig.metadata);
          if (parsed.contentCn) {
            defaultConfig.intro.contentCn = parsed.contentCn;
          }
          if (parsed.titleCn) {
            defaultConfig.intro.titleCn = parsed.titleCn;
          }
        }
      }

      setWorldviewConfig(defaultConfig);
    } catch (error) {
      console.error('迁移旧配置失败:', error);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const saveConfig = async () => {
    setSaving(true);
    try {
      const slug = 'worldview-tabs-config';

      // 检查是否已存在配置
      const response = await contentApi.getContents({
        type: 'CONFIG',
        search: slug,
        limit: 1,
      });

      const configData = {
        type: 'CONFIG' as const,
        slug,
        titleCn: '世界观标签页配置',
        metadata: JSON.stringify(worldviewConfig),
        status: 'PUBLISHED' as const,
      };

      if (response.success && response.data.items.length > 0) {
        await contentApi.updateContent(response.data.items[0].id, configData);
      } else {
        await contentApi.createContent(configData);
      }

      toast.success('世界观配置已保存');
    } catch (error) {
      console.error('保存世界观配置失败:', error);
      toast.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">世界观模块</h1>
          <p className="text-slate-500 mt-1">配置世界观页面的5个标签页内容（理想城、流星雨、居民、通行证、地理）</p>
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
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm"
        >
          <WorldviewTabsSection
            value={worldviewConfig}
            onChange={setWorldviewConfig}
            saving={saving}
            onSave={saveConfig}
          />
        </motion.div>
      )}

      {!loading && (
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <BookOpen className="w-4 h-4" />
          配置保存后，前台世界观页面将自动更新显示
        </div>
      )}
    </div>
  );
};

export default StoryPageView;
