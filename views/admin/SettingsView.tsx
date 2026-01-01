




import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Globe,
  Share2,
  Save,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  CheckCircle,
} from 'lucide-react';
import { contentApi } from '../../services/api';
import { useToast } from '../../components/admin/ToastProvider';
import { safeParseJsonObject } from './shared/json';
import type { SiteSettings } from './settings/types';
import { defaultSettings } from './settings/defaults';
import BasicTab from './settings/tabs/BasicTab';
import SocialTab from './settings/tabs/SocialTab';
import TicketTab from './settings/tabs/TicketTab';

const SettingsView: React.FC = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [hasChanges, setHasChanges] = useState(false);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const response = await contentApi.getContents({
        type: 'CONFIG',
        search: 'site-settings',
        limit: 1,
      });
      if (response.success && response.data.items.length > 0) {
        const config = response.data.items[0];
        if (config.metadata) {
          const saved = safeParseJsonObject(config.metadata);
          setSettings({ ...defaultSettings, ...saved });
        }
      }
    } catch (error) {
      console.error('获取设置失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await contentApi.getContents({
        type: 'CONFIG',
        search: 'site-settings',
        limit: 1,
      });

      const data = {
        type: 'CONFIG' as const,
        slug: 'site-settings',
        titleCn: '网站设置',
        metadata: JSON.stringify(settings),
        status: 'PUBLISHED' as const,
      };

      if (response.success && response.data.items.length > 0) {
        await contentApi.updateContent(response.data.items[0].id, data);
      } else {
        await contentApi.createContent(data);
      }

      setHasChanges(false);
      toast.success('设置已保存');
    } catch (error) {
      toast.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const updateSettings = <K extends keyof SiteSettings>(
    key: K,
    value: SiteSettings[K]
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const tabs = [
    { id: 'basic', label: '基本信息', icon: Globe },
    { id: 'social', label: '社交媒体', icon: Share2 },
    { id: 'ticket', label: '购票配置', icon: ExternalLink },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">网站设置</h1>
          <p className="text-slate-500 mt-1">配置网站的基本信息和外部链接</p>
        </div>
        <div className="flex items-center gap-3">
          {hasChanges && (
            <span className="flex items-center gap-1 text-sm text-orange-600">
              <AlertCircle className="w-4 h-4" />
              有未保存的更改
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={!hasChanges || saving}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            保存设置
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        <div className="w-56 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                  activeTab === tab.id
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>

          {!hasChanges && !loading && (
            <div className="mt-4 p-4 bg-emerald-50 rounded-xl border border-emerald-100">
              <div className="flex items-center gap-2 text-emerald-700 text-sm">
                <CheckCircle className="w-4 h-4" />
                <span>所有更改已保存</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex-1">
          {loading ? (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 flex items-center justify-center">
              <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
            </div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6"
            >
              {activeTab === 'basic' && <BasicTab settings={settings} updateSettings={updateSettings} />}

              {activeTab === 'social' && <SocialTab settings={settings} updateSettings={updateSettings} />}

              {activeTab === 'ticket' && <TicketTab settings={settings} updateSettings={updateSettings} />}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
