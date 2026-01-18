import React from 'react';
import { BookOpen, Save } from 'lucide-react';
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
        <label className="block text-sm font-medium text-slate-700 mb-1">内容（中文）</label>
        <textarea
          value={value.contentCn}
          onChange={(e) => onChange({ ...value, contentCn: e.target.value })}
          rows={6}
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 resize-none"
        />
      </div>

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


