import React from 'react';
import { BookOpen, ChevronDown, Save } from 'lucide-react';
import ImageUpload from '../../../../components/admin/ImageUpload';
import { StoryIntroConfig } from '../types';

interface StoryIntroSectionProps {
  value: StoryIntroConfig;
  onChange: (next: StoryIntroConfig) => void;
  saving: boolean;
  onSave: () => void;
}

const StoryIntroSection: React.FC<StoryIntroSectionProps> = ({ value, onChange, saving, onSave }) => {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-2 text-lg font-bold text-slate-900 pb-4 border-b border-slate-100">
        <BookOpen className="w-5 h-5 text-emerald-500" />
        世界观简介配置
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">配图</label>
        <ImageUpload
          value={value.image}
          onChange={(url) => onChange({ ...value, image: url })}
          placeholder="上传/粘贴图片 URL"
          aspectRatio="16/9"
          category="世界观"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">标题（中文）</label>
        <input
          type="text"
          value={value.titleCn}
          onChange={(e) => onChange({ ...value, titleCn: e.target.value })}
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">内容（中文）</label>
        <textarea
          value={value.contentCn}
          onChange={(e) => onChange({ ...value, contentCn: e.target.value })}
          rows={6}
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 resize-none"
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
              <label className="block text-xs text-slate-500 mb-1">标题（英文）</label>
              <input
                type="text"
                value={value.titleEn}
                onChange={(e) => onChange({ ...value, titleEn: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">标题（日文）</label>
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
              <label className="block text-xs text-slate-500 mb-1">内容（英文）</label>
              <textarea
                value={value.contentEn}
                onChange={(e) => onChange({ ...value, contentEn: e.target.value })}
                rows={6}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 resize-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">内容（日文）</label>
              <textarea
                value={value.contentJp}
                onChange={(e) => onChange({ ...value, contentJp: e.target.value })}
                rows={6}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 resize-none"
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

export default StoryIntroSection;


