



import React, { useState, useEffect } from 'react';
import {
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react';
import { contentApi, Content, PaginatedResponse } from '../../services/api';
import { useToast } from '../../components/admin/ToastProvider';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { safeParseJsonObject } from './shared/json';
import GuestEditorModal, { GuestCategoryOption, GuestFormData } from './guests/components/GuestEditorModal';
import GuestList from './guests/components/GuestList';

const GuestManageView: React.FC = () => {
  const toast = useToast();
  const [guests, setGuests] = useState<PaginatedResponse<Content> | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showEditor, setShowEditor] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Content | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const [formData, setFormData] = useState<GuestFormData>({
    slug: '',
    nameCn: '',
    nameEn: '',
    nameJp: '',
    roleCn: '',
    roleEn: '',
    roleJp: '',
    categoryCn: '特邀嘉宾',
    categoryEn: 'Special Guest',
    categoryJp: '特別ゲスト',
    descCn: '',
    descEn: '',
    descJp: '',
    image: '',
    bilibili: '',
    weibo: '',
    twitter: '',
    sortOrder: 0,
  });

  const categoryOptions: GuestCategoryOption[] = [
    { cn: '特邀嘉宾', en: 'Special Guest', jp: '特別ゲスト' },
    { cn: '常驻嘉宾', en: 'Regular Guest', jp: 'レギュラーゲスト' },
    { cn: '神秘嘉宾', en: 'Mystery Guest', jp: 'ミステリーゲスト' },
  ];

  const fetchGuests = async () => {
    setLoading(true);
    try {
      const response = await contentApi.getContents({
        type: 'RESIDENT',
        search: search || undefined,
        limit: 100, 
      });
      if (response.success) {
        
        const sortedItems = [...response.data.items].sort((a, b) => a.sortOrder - b.sortOrder);
        setGuests({
          ...response.data,
          items: sortedItems,
        });
      }
    } catch (error) {
      toast.error('获取嘉宾列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuests();
  }, []);

  const handleSearch = () => {
    fetchGuests();
  };

  const handleCreate = () => {
    setEditingGuest(null);
    setFormData({
      slug: '',
      nameCn: '',
      nameEn: '',
      nameJp: '',
      roleCn: '',
      roleEn: '',
      roleJp: '',
      categoryCn: '特邀嘉宾',
      categoryEn: 'Special Guest',
      categoryJp: '特別ゲスト',
      descCn: '',
      descEn: '',
      descJp: '',
      image: '',
      bilibili: '',
      weibo: '',
      twitter: '',
      sortOrder: guests?.items.length || 0,
    });
    setShowEditor(true);
  };

  const handleEdit = (item: Content) => {
    setEditingGuest(item);
    const metadata = safeParseJsonObject(item.metadata);
    setFormData({
      slug: item.slug,
      nameCn: item.titleCn,
      nameEn: item.titleEn || '',
      nameJp: item.titleJp || '',
      roleCn: metadata.role?.cn || '',
      roleEn: metadata.role?.en || '',
      roleJp: metadata.role?.jp || '',
      categoryCn: metadata.category?.cn || '特邀嘉宾',
      categoryEn: metadata.category?.en || 'Special Guest',
      categoryJp: metadata.category?.jp || '特別ゲスト',
      descCn: item.contentCn || '',
      descEn: item.contentEn || '',
      descJp: item.contentJp || '',
      image: item.image || '',
      bilibili: metadata.bilibili || '',
      weibo: metadata.weibo || '',
      twitter: metadata.twitter || '',
      sortOrder: item.sortOrder,
    });
    setShowEditor(true);
  };

  const handleSave = async () => {
    if (!formData.nameCn.trim()) {
      toast.warning('请填写嘉宾名称');
      return;
    }

    setSaving(true);
    try {
      
      const data: any = {
        type: 'RESIDENT' as const,
        slug: formData.slug || formData.nameCn.toLowerCase().replace(/\s+/g, '-'),
        titleCn: formData.nameCn,
        titleEn: formData.nameEn || undefined,
        titleJp: formData.nameJp || undefined,
        contentCn: formData.descCn || undefined,
        contentEn: formData.descEn || undefined,
        contentJp: formData.descJp || undefined,
        sortOrder: formData.sortOrder,
        status: 'PUBLISHED' as const, 
        metadata: JSON.stringify({
          role: {
            cn: formData.roleCn,
            en: formData.roleEn,
            jp: formData.roleJp,
          },
          category: {
            cn: formData.categoryCn,
            en: formData.categoryEn,
            jp: formData.categoryJp,
          },
          bilibili: formData.bilibili,
          weibo: formData.weibo,
          twitter: formData.twitter,
        }),
      };

      
      if (editingGuest) {
        
        if (formData.image.trim()) {
          data.image = formData.image;
        } else if (editingGuest.image) {
          data.image = editingGuest.image; 
        }
        
      } else {
        
        if (formData.image.trim()) {
          data.image = formData.image;
        }
      }

      if (editingGuest) {
        await contentApi.updateContent(editingGuest.id, data);
        toast.success('嘉宾信息已更新');
      } else {
        await contentApi.createContent(data);
        toast.success('嘉宾已添加');
      }
      setShowEditor(false);
      fetchGuests();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (id: string) => {
    try {
      await contentApi.publishContent(id);
      toast.success('嘉宾已发布');
      fetchGuests();
    } catch (error) {
      toast.error('发布失败');
    }
  };

  const handleUnpublish = async (id: string) => {
    try {
      await contentApi.unpublishContent(id);
      toast.success('嘉宾已隐藏');
      fetchGuests();
    } catch (error) {
      toast.error('操作失败');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await contentApi.deleteContent(id);
      toast.success('嘉宾已删除');
      setDeleteConfirm(null);
      fetchGuests();
    } catch (error) {
      toast.error('删除失败');
    }
  };

  const handleMoveUp = async (index: number) => {
    if (!guests || index === 0) return;
    const items = [...guests.items];
    const current = items[index];
    const prev = items[index - 1];
    
    try {
      await Promise.all([
        contentApi.updateContent(current.id, { sortOrder: prev.sortOrder }),
        contentApi.updateContent(prev.id, { sortOrder: current.sortOrder }),
      ]);
      fetchGuests();
    } catch (error) {
      toast.error('调整排序失败');
    }
  };

  const handleMoveDown = async (index: number) => {
    if (!guests || index === guests.items.length - 1) return;
    const items = [...guests.items];
    const current = items[index];
    const next = items[index + 1];
    
    try {
      await Promise.all([
        contentApi.updateContent(current.id, { sortOrder: next.sortOrder }),
        contentApi.updateContent(next.id, { sortOrder: current.sortOrder }),
      ]);
      fetchGuests();
    } catch (error) {
      toast.error('调整排序失败');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">嘉宾管理</h1>
          <p className="text-slate-500 mt-1">管理前台展示的嘉宾委员会成员</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            添加嘉宾
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="搜索嘉宾名称..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>
          <button
            onClick={fetchGuests}
            disabled={loading}
            className="p-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <GuestList
        loading={loading}
        items={guests?.items || []}
        onMoveUp={handleMoveUp}
        onMoveDown={handleMoveDown}
        onPublish={handlePublish}
        onUnpublish={handleUnpublish}
        onEdit={handleEdit}
        onDeleteRequest={setDeleteConfirm}
      />

      <GuestEditorModal
        open={showEditor}
        saving={saving}
        editingGuest={editingGuest}
        formData={formData}
        onFormChange={setFormData}
        categoryOptions={categoryOptions}
        onClose={() => setShowEditor(false)}
        onSave={handleSave}
      />

      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => deleteConfirm && handleDelete(deleteConfirm)}
        title="删除嘉宾"
        message="确定要删除这位嘉宾吗？此操作不可恢复。"
        confirmText="删除"
        type="danger"
      />
    </div>
  );
};

export default GuestManageView;

