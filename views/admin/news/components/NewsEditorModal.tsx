import React, { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Tag, X, Ticket } from 'lucide-react';
import ImageUpload from '../../../../components/admin/ImageUpload';
import RichContentEditor, {
  ContentBlock,
  parseContentBlocks,
  serializeContentBlocks,
} from '../../../../components/admin/RichContentEditor';
import type { Content } from '../../../../services/api';

export interface NewsFormData {
  slug: string;
  titleCn: string;
  contentCn: string;
  image: string;
  category: string;
  date: string;
  showInTicketNotice: boolean;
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

              {/* 展会须知勾选框 */}
              <div className="flex items-center gap-3 p-4 bg-orange-50 rounded-xl border border-orange-100">
                <input
                  type="checkbox"
                  id="showInTicketNotice"
                  checked={formData.showInTicketNotice}
                  onChange={(e) => onFormChange({ ...formData, showInTicketNotice: e.target.checked })}
                  className="w-5 h-5 text-orange-500 border-slate-300 rounded focus:ring-orange-200"
                />
                <label htmlFor="showInTicketNotice" className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                  <Ticket className="w-4 h-4 text-orange-500" />
                  显示在票务大厅「展会须知」板块
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">标题 *</label>
                <input
                  type="text"
                  value={formData.titleCn}
                  onChange={(e) => onFormChange({ ...formData, titleCn: e.target.value })}
                  placeholder="新闻标题"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">新闻内容（支持图文混排）</label>
                <RichContentEditorWrapper
                  contentCn={formData.contentCn}
                  onChange={(val) => onFormChange({ ...formData, contentCn: val })}
                  category="新闻"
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
                type="button"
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

/** Bridges string-based formData.contentCn ↔ ContentBlock[] for the editor */
const RichContentEditorWrapper: React.FC<{
  contentCn: string;
  onChange: (raw: string) => void;
  category?: string;
}> = ({ contentCn, onChange, category }) => {
  const blocks = useMemo(() => parseContentBlocks(contentCn), [contentCn]);

  const handleChange = (next: ContentBlock[]) => {
    onChange(serializeContentBlocks(next));
  };

  return (
    <RichContentEditor value={blocks} onChange={handleChange} category={category} />
  );
};

export default NewsEditorModal;


