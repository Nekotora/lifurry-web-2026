/**
 * @deprecated 此首页票务编辑视图需要根据新的 Pencil 前端设计进行重写。
 * 前端 TicketView.tsx 已全面更新为 2026 接触季版本。
 */
import React, { useEffect, useState } from 'react';
import { Plus, RefreshCw, Trash2, Edit3 } from 'lucide-react';
import { contentApi, Content } from '../../services/api';
import { useToast } from '../../components/admin/ToastProvider';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { safeParseJsonObject } from './shared/json';

interface TicketForm {
  id?: string;
  slug: string;
  titleCn: string;
  price: string;
  desc: string;
  sortOrder: number;
}

const createEmptyForm = (): TicketForm => ({
  slug: '',
  titleCn: '',
  price: '',
  desc: '',
  sortOrder: 0,
});

const HomeTicketView: React.FC = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tickets, setTickets] = useState<Content[]>([]);
  const [showEditor, setShowEditor] = useState(false);
  const [form, setForm] = useState<TicketForm>(createEmptyForm());
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const resp = await contentApi.getContents({ type: 'TICKET', limit: 100 });
      if (resp.success) {
        const sorted = [...resp.data.items].sort((a, b) => a.sortOrder - b.sortOrder);
        setTickets(sorted);
      }
    } catch {
      toast.error('加载票务档位失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const openCreate = () => {
    setForm(createEmptyForm());
    setShowEditor(true);
  };

  const openEdit = (item: Content) => {
    const metadata = safeParseJsonObject(item.metadata);
    setForm({
      id: item.id,
      slug: item.slug,
      titleCn: item.titleCn || '',
      price: metadata.price || '',
      desc: item.contentCn || '',
      sortOrder: item.sortOrder || 0,
    });
    setShowEditor(true);
  };

  const handleSave = async () => {
    if (!form.titleCn.trim()) {
      toast.warning('请填写票务名称');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        type: 'TICKET' as const,
        slug: form.slug || form.titleCn.toLowerCase().replace(/\s+/g, '-'),
        titleCn: form.titleCn,
        contentCn: form.desc,
        sortOrder: form.sortOrder,
        status: 'PUBLISHED' as const,
        metadata: JSON.stringify({ price: form.price }),
      };

      if (form.id) {
        await contentApi.updateContent(form.id, payload);
        toast.success('票务档位已更新');
      } else {
        await contentApi.createContent(payload);
        toast.success('票务档位已创建');
      }

      setShowEditor(false);
      fetchTickets();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await contentApi.deleteContent(id);
      toast.success('票务档位已删除');
      setDeleteConfirm(null);
      fetchTickets();
    } catch {
      toast.error('删除失败');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">入城通行证</h1>
          <p className="text-slate-500 mt-1">配置首页票务档位（仅中文字段）</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchTickets}
            disabled={loading}
            className="p-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            新增档位
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
          </div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-20 text-slate-400">暂无票务档位</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {tickets.map((item) => {
              const metadata = safeParseJsonObject(item.metadata);
              return (
                <div key={item.id} className="p-4 flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <p className="font-bold text-slate-900">{item.titleCn}</p>
                      <span className="text-sm text-emerald-600 font-semibold">¥{metadata.price || '-'}</span>
                    </div>
                    <p className="text-sm text-slate-500 mt-1 truncate">{item.contentCn || '无描述'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEdit(item)}
                      className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(item.id)}
                      className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showEditor && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-6">
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-xl">
            <div className="px-6 py-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">{form.id ? '编辑票务档位' : '新增票务档位'}</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">档位名称 *</label>
                <input
                  type="text"
                  value={form.titleCn}
                  onChange={(e) => setForm({ ...form, titleCn: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">价格</label>
                <input
                  type="text"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="298"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">简介</label>
                <textarea
                  value={form.desc}
                  onChange={(e) => setForm({ ...form, desc: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">排序</label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
              <button
                onClick={() => setShowEditor(false)}
                className="px-6 py-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors font-medium"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-medium disabled:opacity-50"
              >
                {saving ? '保存中...' : '保存'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => deleteConfirm && handleDelete(deleteConfirm)}
        title="删除票务档位"
        message="确定要删除该档位吗？此操作不可恢复。"
        confirmText="删除"
        type="danger"
      />
    </div>
  );
};

export default HomeTicketView;
