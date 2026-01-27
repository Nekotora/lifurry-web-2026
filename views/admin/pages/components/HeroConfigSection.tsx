import React from 'react';
import { Home, Save } from 'lucide-react';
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

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="button"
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


