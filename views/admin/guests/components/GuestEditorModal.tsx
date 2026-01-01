import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import ImageUpload from '../../../../components/admin/ImageUpload';
import type { Content } from '../../../../services/api';

export interface GuestFormData {
  slug: string;
  nameCn: string;
  nameEn: string;
  nameJp: string;
  roleCn: string;
  roleEn: string;
  roleJp: string;
  categoryCn: string;
  categoryEn: string;
  categoryJp: string;
  descCn: string;
  descEn: string;
  descJp: string;
  image: string;
  bilibili: string;
  weibo: string;
  twitter: string;
  sortOrder: number;
}

export interface GuestCategoryOption {
  cn: string;
  en: string;
  jp: string;
}

interface GuestEditorModalProps {
  open: boolean;
  saving: boolean;
  editingGuest: Content | null;
  formData: GuestFormData;
  onFormChange: (next: GuestFormData) => void;
  categoryOptions: GuestCategoryOption[];
  onClose: () => void;
  onSave: () => void;
}

const GuestEditorModal: React.FC<GuestEditorModalProps> = ({
  open,
  saving,
  editingGuest,
  formData,
  onFormChange,
  categoryOptions,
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
              <h2 className="text-xl font-bold text-slate-900">{editingGuest ? '编辑嘉宾' : '添加嘉宾'}</h2>
              <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">嘉宾头像</label>
                <div className="w-40">
                  <ImageUpload
                    value={formData.image}
                    onChange={(url) => onFormChange({ ...formData, image: url })}
                    placeholder="上传头像"
                    aspectRatio="1/1"
                    category="嘉宾"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">中文名称 *</label>
                <input
                  type="text"
                  value={formData.nameCn}
                  onChange={(e) => onFormChange({ ...formData, nameCn: e.target.value })}
                  placeholder="嘉宾中文名"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">英文名称</label>
                  <input
                    type="text"
                    value={formData.nameEn}
                    onChange={(e) => onFormChange({ ...formData, nameEn: e.target.value })}
                    placeholder="English Name"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">日文名称</label>
                  <input
                    type="text"
                    value={formData.nameJp}
                    onChange={(e) => onFormChange({ ...formData, nameJp: e.target.value })}
                    placeholder="日本語名"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">角色（中文）</label>
                  <input
                    type="text"
                    value={formData.roleCn}
                    onChange={(e) => onFormChange({ ...formData, roleCn: e.target.value })}
                    placeholder="如：旧剧场指挥"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">角色（英文）</label>
                  <input
                    type="text"
                    value={formData.roleEn}
                    onChange={(e) => onFormChange({ ...formData, roleEn: e.target.value })}
                    placeholder="Theater Conductor"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">角色（日文）</label>
                  <input
                    type="text"
                    value={formData.roleJp}
                    onChange={(e) => onFormChange({ ...formData, roleJp: e.target.value })}
                    placeholder="劇場の指揮者"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">嘉宾类型</label>
                <select
                  value={formData.categoryCn}
                  onChange={(e) => {
                    const selected = categoryOptions.find((o) => o.cn === e.target.value);
                    if (selected) {
                      onFormChange({
                        ...formData,
                        categoryCn: selected.cn,
                        categoryEn: selected.en,
                        categoryJp: selected.jp,
                      });
                    }
                  }}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                >
                  {categoryOptions.map((opt) => (
                    <option key={opt.cn} value={opt.cn}>
                      {opt.cn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">嘉宾介绍（中文）</label>
                <textarea
                  value={formData.descCn}
                  onChange={(e) => onFormChange({ ...formData, descCn: e.target.value })}
                  rows={4}
                  placeholder="嘉宾的详细介绍..."
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 resize-none"
                />
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h3 className="text-sm font-medium text-slate-700">社交媒体链接</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Bilibili</label>
                    <input
                      type="url"
                      value={formData.bilibili}
                      onChange={(e) => onFormChange({ ...formData, bilibili: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">微博</label>
                    <input
                      type="url"
                      value={formData.weibo}
                      onChange={(e) => onFormChange({ ...formData, weibo: e.target.value })}
                      placeholder="https://..."//weibo.com/..."
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Twitter</label>
                    <input
                      type="url"
                      value={formData.twitter}
                      onChange={(e) => onFormChange({ ...formData, twitter: e.target.value })}
                      placeholder="https://..."//twitter.com/..."
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
                    />
                  </div>
                </div>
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

export default GuestEditorModal;


