import React from 'react';
import { Calendar, ChevronDown, Home, MapPin, Save } from 'lucide-react';
import ImageUpload from '../../../../components/admin/ImageUpload';
import { HeroConfig } from '../types';

interface HeroConfigSectionProps {
  value: HeroConfig;
  onChange: (next: HeroConfig) => void;
  saving: boolean;
  onSave: () => void;
}

const HeroConfigSection: React.FC<HeroConfigSectionProps> = ({ value, onChange, saving, onSave }) => {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-2 text-lg font-bold text-slate-900 pb-4 border-b border-slate-100">
        <Home className="w-5 h-5 text-emerald-500" />
        首页 Hero 区域配置
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">背景图片</label>
        <ImageUpload
          value={value.backgroundImage}
          onChange={(url) => onChange({ ...value, backgroundImage: url })}
          placeholder="上传首页背景图"
          aspectRatio="16/9"
          category="首页"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            <MapPin className="w-4 h-4 inline mr-1" />
            地点标签（中文）
          </label>
          <input
            type="text"
            value={value.locationCn}
            onChange={(e) => onChange({ ...value, locationCn: e.target.value })}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            <Calendar className="w-4 h-4 inline mr-1" />
            日期标签（中文）
          </label>
          <input
            type="text"
            value={value.dateCn}
            onChange={(e) => onChange({ ...value, dateCn: e.target.value })}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">主标题（中文）</label>
        <input
          type="text"
          value={value.titleCn}
          onChange={(e) => onChange({ ...value, titleCn: e.target.value })}
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">副标题（中文）</label>
        <input
          type="text"
          value={value.subtitleCn}
          onChange={(e) => onChange({ ...value, subtitleCn: e.target.value })}
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
        />
      </div>

      <details className="group">
        <summary className="cursor-pointer text-sm font-medium text-slate-500 hover:text-slate-700 flex items-center gap-2">
          <ChevronDown className="w-4 h-4 group-open:rotate-180 transition-transform" />
          英文 / 日文配置
        </summary>
        <div className="mt-4 space-y-4 pl-6 border-l-2 border-slate-100">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-500 mb-1">主标题（英文）</label>
              <input
                type="text"
                value={value.titleEn}
                onChange={(e) => onChange({ ...value, titleEn: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">主标题（日文）</label>
              <input
                type="text"
                value={value.titleJp}
                onChange={(e) => onChange({ ...value, titleJp: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-500 mb-1">副标题（英文）</label>
              <input
                type="text"
                value={value.subtitleEn}
                onChange={(e) => onChange({ ...value, subtitleEn: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">副标题（日文）</label>
              <input
                type="text"
                value={value.subtitleJp}
                onChange={(e) => onChange({ ...value, subtitleJp: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
          </div>
        </div>
      </details>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          onClick={onSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-medium disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? '保存中...' : '保存'}
        </button>
      </div>
    </div>
  );
};

export default HeroConfigSection;


