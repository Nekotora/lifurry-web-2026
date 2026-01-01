import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle, DollarSign, X } from 'lucide-react';
import ImageUpload from '../../../../components/admin/ImageUpload';
import { Benefit, TicketTier } from '../types';

interface TierEditorModalProps {
  open: boolean;
  saving: boolean;
  editingTier: TicketTier | null;
  tierForm: TicketTier;
  onTierFormChange: (next: TicketTier) => void;

  benefitInput: string;
  onBenefitInputChange: (next: string) => void;
  benefitType: 'basic' | 'premium';
  onBenefitTypeChange: (next: 'basic' | 'premium') => void;

  onAddBenefit: () => void;
  onRemoveBenefit: (index: number) => void;
  onToggleBenefitType: (index: number) => void;

  onClose: () => void;
  onSave: () => void;
}

const TierEditorModal: React.FC<TierEditorModalProps> = ({
  open,
  saving,
  editingTier,
  tierForm,
  onTierFormChange,
  benefitInput,
  onBenefitInputChange,
  benefitType,
  onBenefitTypeChange,
  onAddBenefit,
  onRemoveBenefit,
  onToggleBenefitType,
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
            className="w-full max-w-2xl bg-white rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-xl font-bold text-slate-900">
                {editingTier ? '编辑票务档位' : '添加票务档位'}
              </h2>
              <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">档位名称 *</label>
                <input
                  type="text"
                  value={tierForm.name}
                  onChange={(e) => onTierFormChange({ ...tierForm, name: e.target.value })}
                  placeholder="如：普票、赞助、顶赞"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    <DollarSign className="w-4 h-4 inline" />
                    价格 *
                  </label>
                  <input
                    type="text"
                    value={tierForm.price}
                    onChange={(e) => onTierFormChange({ ...tierForm, price: e.target.value })}
                    placeholder="¥298"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">原价</label>
                  <input
                    type="text"
                    value={tierForm.originalPrice || ''}
                    onChange={(e) => onTierFormChange({ ...tierForm, originalPrice: e.target.value })}
                    placeholder="¥338"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">价格标签</label>
                  <input
                    type="text"
                    value={tierForm.priceLabel || ''}
                    onChange={(e) => onTierFormChange({ ...tierForm, priceLabel: e.target.value })}
                    placeholder="（特惠）"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">档位描述</label>
                <input
                  type="text"
                  value={tierForm.desc}
                  onChange={(e) => onTierFormChange({ ...tierForm, desc: e.target.value })}
                  placeholder="基础入场与全套周边物料包"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <CheckCircle className="w-4 h-4 inline mr-1" />
                  包含权益
                </label>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={benefitInput}
                    onChange={(e) => onBenefitInputChange(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), onAddBenefit())}
                    placeholder="输入权益名称，按回车添加"
                    className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                  <select
                    value={benefitType}
                    onChange={(e) => onBenefitTypeChange(e.target.value as Benefit['type'])}
                    className="px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 bg-white"
                  >
                    <option value="basic">普通权益（绿色勾）</option>
                    <option value="premium">进阶权益（金色勾）</option>
                  </select>
                  <button
                    type="button"
                    onClick={onAddBenefit}
                    className="px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors"
                  >
                    添加
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {tierForm.benefits.map((benefit, index) => (
                    <span
                      key={index}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm border ${
                        benefit.type === 'premium'
                          ? 'bg-amber-50 text-amber-700 border-amber-300'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-300'
                      }`}
                    >
                      <CheckCircle
                        className={`w-4 h-4 ${
                          benefit.type === 'premium' ? 'text-amber-600' : 'text-emerald-600'
                        }`}
                      />
                      {benefit.text}
                      <button
                        type="button"
                        onClick={() => onToggleBenefitType(index)}
                        className={`ml-1 px-1.5 py-0.5 rounded text-xs ${
                          benefit.type === 'premium'
                            ? 'bg-amber-200 text-amber-800 hover:bg-amber-300'
                            : 'bg-emerald-200 text-emerald-800 hover:bg-emerald-300'
                        }`}
                        title="点击切换权益类型"
                      >
                        {benefit.type === 'premium' ? '进阶' : '普通'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveBenefit(index)}
                        className="ml-1 hover:text-red-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  {tierForm.benefits.length === 0 && (
                    <span className="text-slate-400 text-sm">暂无权益</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">档位主题图</label>
                <ImageUpload
                  value={tierForm.image || ''}
                  onChange={(url) => onTierFormChange({ ...tierForm, image: url })}
                  placeholder="上传档位主题图"
                  aspectRatio="4/3"
                  category="票务"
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

export default TierEditorModal;


