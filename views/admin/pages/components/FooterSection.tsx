import React, { useState } from 'react';
import { Heart, Plus, Save, Trash2 } from 'lucide-react';
import { FooterConfig } from '../types';

interface FooterSectionProps {
  value: FooterConfig;
  onChange: (next: FooterConfig) => void;
  saving: boolean;
  onSave: () => void;
}

const FooterSection: React.FC<FooterSectionProps> = ({ value, onChange, saving, onSave }) => {
  const [newThank, setNewThank] = useState('');

  const handleAddThank = () => {
    const t = newThank.trim();
    if (t && !value.thanksList.includes(t)) {
      onChange({ ...value, thanksList: [...value.thanksList, t] });
      setNewThank('');
    }
  };

  const handleRemoveThank = (index: number) => {
    onChange({ ...value, thanksList: value.thanksList.filter((_, i) => i !== index) });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-2 text-lg font-bold text-slate-900 pb-4 border-b border-slate-100">
        <Heart className="w-5 h-5 text-emerald-500" />
        页脚配置
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">署名（中文）</label>
          <input
            type="text"
            value={value.authorCn}
            onChange={(e) => onChange({ ...value, authorCn: e.target.value })}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">署名（英文）</label>
          <input
            type="text"
            value={value.authorEn}
            onChange={(e) => onChange({ ...value, authorEn: e.target.value })}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">署名（日文）</label>
          <input
            type="text"
            value={value.authorJp}
            onChange={(e) => onChange({ ...value, authorJp: e.target.value })}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">致谢列表</label>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newThank}
            onChange={(e) => setNewThank(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddThank())}
            placeholder="输入致谢名称，按回车添加"
            className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
          <button
            type="button"
            onClick={handleAddThank}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors"
          >
            <Plus className="w-4 h-4" />
            添加
          </button>
        </div>

        {value.thanksList.length === 0 ? (
          <div className="text-sm text-slate-400">暂无致谢</div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {value.thanksList.map((t, i) => (
              <span
                key={`${t}-${i}`}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700"
              >
                {t}
                <button
                  type="button"
                  onClick={() => handleRemoveThank(i)}
                  className="text-slate-400 hover:text-red-500"
                  title="移除"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </span>
            ))}
          </div>
        )}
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

export default FooterSection;


