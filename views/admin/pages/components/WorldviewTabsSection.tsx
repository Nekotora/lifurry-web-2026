import React, { useState } from 'react';
import { Globe, Save, Plus, MapPin } from 'lucide-react';
import type { WorldviewTabsConfig, GeographyLocation } from '../types';

interface WorldviewTabsSectionProps {
  value: WorldviewTabsConfig;
  onChange: (next: WorldviewTabsConfig) => void;
  saving: boolean;
  onSave: () => void;
}

type TabKey = 'intro' | 'idealCity' | 'meteorShower' | 'resident' | 'passport' | 'geography';

const TAB_LABELS: Record<TabKey, string> = {
  intro: '页面介绍',
  idealCity: '理想城',
  meteorShower: '流星雨',
  resident: '居民',
  passport: '通行证',
  geography: '地理',
};

const WorldviewTabsSection: React.FC<WorldviewTabsSectionProps> = ({
  value,
  onChange,
  saving,
  onSave,
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>('intro');

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Globe className="w-5 h-5 text-emerald-500" />
          世界观文字内容配置
        </div>
        <button
          onClick={onSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-medium disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? '保存中...' : '保存配置'}
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 flex-wrap">
        {(Object.keys(TAB_LABELS) as TabKey[]).map((key) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === key
                ? 'bg-emerald-500 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {TAB_LABELS[key]}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-slate-50 rounded-xl p-6">
        {activeTab === 'intro' && (
          <div className="space-y-4">
            <h3 className="font-bold text-slate-800">页面顶部介绍</h3>
            <p className="text-sm text-slate-500">此内容显示在世界观页面顶部，所有标签页共享</p>
            <textarea
              value={value.intro.contentCn}
              onChange={(e) => onChange({
                ...value,
                intro: { ...value.intro, contentCn: e.target.value }
              })}
              rows={6}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 resize-none"
              placeholder="页面顶部的介绍文字"
            />
          </div>
        )}

        {activeTab === 'idealCity' && (
          <div className="space-y-4">
            <h3 className="font-bold text-slate-800">理想城 - 内容</h3>
            <p className="text-sm text-slate-500">理想城标签页的主要文字内容（支持换行）</p>
            <textarea
              value={value.idealCity.contentCn}
              onChange={(e) => onChange({
                ...value,
                idealCity: { ...value.idealCity, contentCn: e.target.value }
              })}
              rows={15}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 resize-none font-mono text-sm"
              placeholder="输入理想城的介绍内容..."
            />
          </div>
        )}

        {activeTab === 'meteorShower' && (
          <MeteorShowerEditor
            paragraphs={value.meteorShower.paragraphs}
            onChange={(paragraphs) => onChange({
              ...value,
              meteorShower: { ...value.meteorShower, paragraphs }
            })}
          />
        )}

        {activeTab === 'resident' && (
          <div className="space-y-4">
            <h3 className="font-bold text-slate-800">居民 - 默认显示文字</h3>
            <p className="text-sm text-slate-500">居民页面的介绍文字</p>
            <textarea
              value={value.resident.introCn}
              onChange={(e) => onChange({
                ...value,
                resident: { ...value.resident, introCn: e.target.value }
              })}
              rows={6}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 resize-none"
              placeholder="居民页面的介绍内容"
            />
          </div>
        )}

        {activeTab === 'passport' && (
          <div className="space-y-4">
            <h3 className="font-bold text-slate-800">通行证 - 内容</h3>
            <p className="text-sm text-slate-500">通行证标签页的介绍文字</p>
            <textarea
              value={value.passport.contentCn}
              onChange={(e) => onChange({
                ...value,
                passport: { ...value.passport, contentCn: e.target.value }
              })}
              rows={8}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 resize-none"
              placeholder="通行证的介绍内容"
            />
          </div>
        )}

        {activeTab === 'geography' && (
          <GeographyEditor
            introCn={value.geography.introCn}
            locations={value.geography.locations}
            onChange={(data) => onChange({
              ...value,
              geography: { ...value.geography, ...data }
            })}
          />
        )}
      </div>
    </div>
  );
};

/** 流星雨编辑器 - 多段落 */
const MeteorShowerEditor: React.FC<{
  paragraphs: string[];
  onChange: (paragraphs: string[]) => void;
}> = ({ paragraphs, onChange }) => {
  const addParagraph = () => {
    onChange([...paragraphs, '']);
  };

  const updateParagraph = (index: number, text: string) => {
    const newParagraphs = [...paragraphs];
    newParagraphs[index] = text;
    onChange(newParagraphs);
  };

  const removeParagraph = (index: number) => {
    onChange(paragraphs.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-slate-800">流星雨 - 段落内容</h3>
          <p className="text-sm text-slate-500">可添加多个段落，每个段落会单独显示</p>
        </div>
        <button
          type="button"
          onClick={addParagraph}
          className="flex items-center gap-1 px-3 py-1.5 text-sm bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-colors"
        >
          <Plus className="w-4 h-4" />
          添加段落
        </button>
      </div>

      {paragraphs.length === 0 ? (
        <div className="text-center py-8 text-slate-400 bg-white rounded-xl border border-slate-200">
          还没有段落，点击上方按钮添加
        </div>
      ) : (
        <div className="space-y-4">
          {paragraphs.map((para, index) => (
            <div key={index} className="relative">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-600">段落 {index + 1}</span>
                <button
                  type="button"
                  onClick={() => removeParagraph(index)}
                  className="text-red-400 hover:text-red-600 transition-colors text-sm"
                >
                  删除
                </button>
              </div>
              <textarea
                value={para}
                onChange={(e) => updateParagraph(index, e.target.value)}
                rows={6}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 resize-none"
                placeholder={`第 ${index + 1} 段内容`}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/** 地理编辑器 - 最多3个地点配置 */
const GeographyEditor: React.FC<{
  introCn: string;
  locations: GeographyLocation[];
  onChange: (data: { introCn?: string; locations?: GeographyLocation[] }) => void;
}> = ({ introCn, locations, onChange }) => {
  // 确保始终有3个地点配置
  const ensuredLocations: GeographyLocation[] = [
    locations[0] || { id: 'loc-1', name: '', thumbnail: '', mainImage: '' },
    locations[1] || { id: 'loc-2', name: '', thumbnail: '', mainImage: '' },
    locations[2] || { id: 'loc-3', name: '', thumbnail: '', mainImage: '' },
  ];

  const updateLocation = (index: number, data: Partial<GeographyLocation>) => {
    const newLocations = [...ensuredLocations];
    newLocations[index] = { ...newLocations[index], ...data };
    onChange({ locations: newLocations });
  };

  return (
    <div className="space-y-6">
      {/* 简介 */}
      <div className="space-y-2">
        <h3 className="font-bold text-slate-800">地理 - 介绍文字</h3>
        <p className="text-sm text-slate-500">地理页面的介绍内容</p>
        <textarea
          value={introCn}
          onChange={(e) => onChange({ introCn: e.target.value })}
          rows={4}
          className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 resize-none"
          placeholder="地理页面的介绍内容"
        />
      </div>

      {/* 地点配置 */}
      <div className="space-y-4">
        <div>
          <h3 className="font-bold text-slate-800">地点配置（最多3个）</h3>
          <p className="text-sm text-slate-500">配置每个地点的名称、缩略图和大图</p>
        </div>

        <div className="space-y-4">
          {ensuredLocations.map((location, index) => (
            <div
              key={location.id}
              className="bg-white rounded-xl border border-slate-200 p-4 space-y-4"
            >
              <div className="flex items-center gap-2 text-slate-700 font-medium">
                <MapPin className="w-4 h-4 text-emerald-500" />
                地点 {index + 1}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    地点名称
                  </label>
                  <input
                    type="text"
                    value={location.name}
                    onChange={(e) => updateLocation(index, { name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-200"
                    placeholder="如：纪念碑区"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    缩略图路径
                  </label>
                  <input
                    type="text"
                    value={location.thumbnail}
                    onChange={(e) => updateLocation(index, { thumbnail: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-200"
                    placeholder="/sucai/910.png"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    大图路径
                  </label>
                  <input
                    type="text"
                    value={location.mainImage}
                    onChange={(e) => updateLocation(index, { mainImage: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-200"
                    placeholder="/sucai/911.png"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WorldviewTabsSection;
