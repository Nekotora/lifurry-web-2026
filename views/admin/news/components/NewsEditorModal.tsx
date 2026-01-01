import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Tag, X } from 'lucide-react';
import ImageUpload from '../../../../components/admin/ImageUpload';
import type { Content } from '../../../../services/api';

export interface NewsFormData {
  slug: string;
  titleCn: string;
  titleEn: string;
  titleJp: string;
  contentCn: string;
  contentEn: string;
  contentJp: string;
  image: string;
  category: string;
  date: string;
}

interface NewsEditorModalProps {
  open: boolean;
  saving: boolean;
  editingNews: Content | null;
  formData: NewsFormData;
  onFormChange: (next: NewsFormData) => void;
  categories: string[];
  onClose: () => void;
  onSave: () => void;
}

const NewsEditorModal: React.FC<NewsEditorModalProps> = ({
  open,
  saving,
  editingNews,
  formData,
  onFormChange,
  categories,
  onClose,
  onSave,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            className="w-full max-w-3xl bg-white rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-xl font-bold text-slate-900">{editingNews ? '编辑新闻' : '发布新闻'}</h2>
              <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">封面图片</label>
                <ImageUpload
                  value={formData.image}
                  onChange={(url) => onFormChange({ ...formData, image: url })}
                  placeholder="上传新闻封面 (建议比例 16:9)"
                  aspectRatio="16/9"
                  category="新闻"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    <Tag className="w-4 h-4 inline mr-1" />
                    分类
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => onFormChange({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    日期
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => onFormChange({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">中文标题 *</label>
                <input
                  type="text"
                  value={formData.titleCn}
                  onChange={(e) => onFormChange({ ...formData, titleCn: e.target.value })}
                  placeholder="新闻标题"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">英文标题</label>
                  <input
                    type="text"
                    value={formData.titleEn}
                    onChange={(e) => onFormChange({ ...formData, titleEn: e.target.value })}
                    placeholder="English Title"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">日文标题</label>
                  <input
                    type="text"
                    value={formData.titleJp}
                    onChange={(e) => onFormChange({ ...formData, titleJp: e.target.value })}
                    placeholder="日本語タイトル"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">新闻内容（中文）</label>
                <textarea
                  value={formData.contentCn}
                  onChange={(e) => onFormChange({ ...formData, contentCn: e.target.value })}
                  rows={6}
                  placeholder="新闻正文内容..."
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 resize-none"
                />
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t border-slate-100 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={onClose}
                className="px-6 py-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors font-medium"
              >
                取消
              </button>
              <button
                onClick={onSave}
                disabled={saving}
                className="px-6 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-medium disabled:opacity-50"
              >
                {saving ? '保存中...' : '保存'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NewsEditorModal;


