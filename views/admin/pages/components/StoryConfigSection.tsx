import React, { useState } from 'react';
import { BookOpen, Save, Plus, Trash2, GripVertical, Type, ChevronDown } from 'lucide-react';
import { StoryConfig, StoryBlock } from '../types';

interface StoryConfigSectionProps {
  value: StoryConfig;
  onChange: (next: StoryConfig) => void;
  saving: boolean;
  onSave: () => void;
}

const StoryConfigSection: React.FC<StoryConfigSectionProps> = ({ value, onChange, saving, onSave }) => {
  const [expandedBlock, setExpandedBlock] = useState<string | null>(null);

  const addBlock = (type: 'text') => {
    const newBlock: StoryBlock = {
      id: `block-${Date.now()}`,
      type,
      sortOrder: value.blocks.length,
      titleCn: '',
      contentCn: '',
    };
    onChange({
      ...value,
      blocks: [...value.blocks, newBlock],
    });
    setExpandedBlock(newBlock.id);
  };

  const removeBlock = (id: string) => {
    onChange({
      ...value,
      blocks: value.blocks.filter(b => b.id !== id).map((b, index) => ({ ...b, sortOrder: index })),
    });
    if (expandedBlock === id) {
      setExpandedBlock(null);
    }
  };

  const updateBlock = (id: string, updates: Partial<StoryBlock>) => {
    onChange({
      ...value,
      blocks: value.blocks.map(b => b.id === id ? { ...b, ...updates } : b),
    });
  };

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    const newBlocks = [...value.blocks];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newBlocks.length) return;

    [newBlocks[index], newBlocks[targetIndex]] = [newBlocks[targetIndex], newBlocks[index]];
    newBlocks.forEach((b, i) => { b.sortOrder = i; });

    onChange({
      ...value,
      blocks: newBlocks,
    });
  };

  const toggleExpand = (id: string) => {
    setExpandedBlock(expandedBlock === id ? null : id);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <BookOpen className="w-5 h-5 text-emerald-500" />
          世界观页面配置
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => addBlock('text')}
            className="flex items-center gap-2 px-4 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Type className="w-4 h-4" />
            添加文字区块
          </button>
        </div>
      </div>

      {value.blocks.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>还没有添加任何区块，点击上方按钮添加</p>
        </div>
      ) : (
        <div className="space-y-4">
          {value.blocks.map((block, index) => (
            <div
              key={block.id}
              className="border border-slate-200 rounded-xl overflow-hidden bg-white"
            >
              <div className="flex items-center justify-between p-4 bg-slate-50 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => moveBlock(index, 'up')}
                      disabled={index === 0}
                      className="text-slate-400 hover:text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      ↑
                    </button>
                    <button
                      onClick={() => moveBlock(index, 'down')}
                      disabled={index === value.blocks.length - 1}
                      className="text-slate-400 hover:text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      ↓
                    </button>
                  </div>
                  <GripVertical className="w-4 h-4 text-slate-400" />
                  <div className="flex items-center gap-2">
                    <Type className="w-4 h-4 text-emerald-500" />
                    <span className="font-medium text-slate-700">
                      文字区块
                    </span>
                    {block.titleCn && (
                      <span className="text-sm text-slate-400">- {block.titleCn}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleExpand(block.id)}
                    className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${expandedBlock === block.id ? 'rotate-180' : ''}`}
                    />
                  </button>
                  <button
                    onClick={() => removeBlock(block.id)}
                    className="p-2 text-red-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {expandedBlock === block.id && (
                <div className="p-6 space-y-4">
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">标题</label>
                      <input
                        type="text"
                        value={block.titleCn || ''}
                        onChange={(e) => updateBlock(block.id, { titleCn: e.target.value })}
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                        placeholder="输入标题"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">内容</label>
                      <textarea
                        value={block.contentCn || ''}
                        onChange={(e) => updateBlock(block.id, { contentCn: e.target.value })}
                        rows={6}
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 resize-none"
                        placeholder="输入内容（支持换行）"
                      />
                    </div>
                  </>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-medium disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? '保存中...' : '保存配置'}
        </button>
      </div>
    </div>
  );
};

export default StoryConfigSection;

