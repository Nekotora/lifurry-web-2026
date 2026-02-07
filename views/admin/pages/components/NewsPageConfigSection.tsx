import React from 'react';
import { Newspaper, Save, Plus, Trash2, GripVertical } from 'lucide-react';
import type { NewsPageConfig, NewsCategoryConfig } from '../types';

interface NewsPageConfigSectionProps {
  value: NewsPageConfig;
  onChange: (next: NewsPageConfig) => void;
  saving: boolean;
  onSave: () => void;
}

const NewsPageConfigSection: React.FC<NewsPageConfigSectionProps> = ({
  value,
  onChange,
  saving,
  onSave,
}) => {
  const addCategory = () => {
    const newCategory: NewsCategoryConfig = {
      id: `cat-${Date.now()}`,
      name: '',
      color: '#6b7280',
      showInTabs: false,
    };
    onChange({
      ...value,
      categories: [...value.categories, newCategory],
    });
  };

  const updateCategory = (id: string, data: Partial<NewsCategoryConfig>) => {
    onChange({
      ...value,
      categories: value.categories.map((cat) =>
        cat.id === id ? { ...cat, ...data } : cat
      ),
    });
  };

  const removeCategory = (id: string) => {
    onChange({
      ...value,
      categories: value.categories.filter((cat) => cat.id !== id),
    });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Newspaper className="w-5 h-5 text-orange-500" />
          城中快报配置
        </div>
        <button
          onClick={onSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors font-medium disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? '保存中...' : '保存配置'}
        </button>
      </div>

      {/* 分类管理 */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-800">新闻分类管理</h3>
            <p className="text-sm text-slate-500">
              配置新闻分类，勾选"显示在标签栏"的分类会出现在前台筛选标签中
            </p>
          </div>
          <button
            type="button"
            onClick={addCategory}
            className="flex items-center gap-1 px-3 py-1.5 text-sm bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 transition-colors"
          >
            <Plus className="w-4 h-4" />
            添加分类
          </button>
        </div>

        {value.categories.length === 0 ? (
          <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-xl border border-slate-200">
            还没有分类，点击上方按钮添加
          </div>
        ) : (
          <div className="space-y-3">
            {value.categories.map((category) => (
              <div
                key={category.id}
                className="flex items-center gap-4 bg-white rounded-xl border border-slate-200 p-4"
              >
                <GripVertical className="w-4 h-4 text-slate-300 cursor-move" />

                {/* 颜色选择 */}
                <div className="flex-shrink-0">
                  <input
                    type="color"
                    value={category.color}
                    onChange={(e) =>
                      updateCategory(category.id, { color: e.target.value })
                    }
                    className="w-10 h-10 rounded-lg cursor-pointer border border-slate-200"
                    title="选择分类颜色"
                  />
                </div>

                {/* 分类名称 */}
                <div className="flex-1">
                  <input
                    type="text"
                    value={category.name}
                    onChange={(e) =>
                      updateCategory(category.id, { name: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-200"
                    placeholder="分类名称"
                  />
                </div>

                {/* 显示在标签栏 */}
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={category.showInTabs}
                    onChange={(e) =>
                      updateCategory(category.id, { showInTabs: e.target.checked })
                    }
                    className="w-4 h-4 text-orange-500 rounded focus:ring-orange-200"
                  />
                  <span className="text-sm text-slate-600 whitespace-nowrap">
                    显示在标签栏
                  </span>
                </label>

                {/* 预览标签 */}
                <div
                  className="text-white text-sm font-medium flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: category.color,
                    borderRadius: '12px 0 12px 0',
                    padding: '0 12px',
                    lineHeight: '24px',
                    minWidth: '60px',
                  }}
                >
                  {category.name || '预览'}
                </div>

                {/* 删除按钮 */}
                <button
                  type="button"
                  onClick={() => removeCategory(category.id)}
                  className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 其他设置 */}
      <div className="space-y-4 pt-4 border-t border-slate-100">
        <h3 className="font-bold text-slate-800">页面设置</h3>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              默认分类（新建新闻时）
            </label>
            <select
              value={value.defaultCategory}
              onChange={(e) =>
                onChange({ ...value, defaultCategory: e.target.value })
              }
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-200"
            >
              {value.categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              每页显示数量
            </label>
            <input
              type="number"
              min={5}
              max={50}
              value={value.pageSize}
              onChange={(e) =>
                onChange({ ...value, pageSize: parseInt(e.target.value) || 10 })
              }
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-200"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsPageConfigSection;
