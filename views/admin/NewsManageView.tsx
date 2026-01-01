



import React, { useState, useEffect } from 'react';
import {
  Plus,
  RefreshCw,
  Search,
  Newspaper,
  Calendar,
} from 'lucide-react';
import { contentApi, Content, PaginatedResponse } from '../../services/api';
import { useToast } from '../../components/admin/ToastProvider';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { safeParseJsonObject } from './shared/json';
import NewsEditorModal, { NewsFormData } from './news/components/NewsEditorModal';
import NewsList from './news/components/NewsList';

const NewsManageView: React.FC = () => {
  const toast = useToast();
  const [news, setNews] = useState<PaginatedResponse<Content> | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showEditor, setShowEditor] = useState(false);
  const [editingNews, setEditingNews] = useState<Content | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const [formData, setFormData] = useState<NewsFormData>({
    slug: '',
    titleCn: '',
    titleEn: '',
    titleJp: '',
    contentCn: '',
    contentEn: '',
    contentJp: '',
    image: '',
    category: '公告',
    date: new Date().toISOString().split('T')[0],
  });

  const categories = ['公告', '回顾', '市集', '活动', '社区'];

  const fetchNews = async () => {
    setLoading(true);
    try {
      const response = await contentApi.getContents({
        type: 'NEWS',
        search: search || undefined,
        limit: 50,
      });
      if (response.success) {
        setNews(response.data);
      }
    } catch (error) {
      toast.error('获取新闻列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const handleSearch = () => {
    fetchNews();
  };

  const handleCreate = () => {
    setEditingNews(null);
    setFormData({
      slug: '',
      titleCn: '',
      titleEn: '',
      titleJp: '',
      contentCn: '',
      contentEn: '',
      contentJp: '',
      image: '',
      category: '公告',
      date: new Date().toISOString().split('T')[0],
    });
    setShowEditor(true);
  };

  const handleEdit = (item: Content) => {
    setEditingNews(item);
    const metadata = safeParseJsonObject(item.metadata);
    setFormData({
      slug: item.slug,
      titleCn: item.titleCn,
      titleEn: item.titleEn || '',
      titleJp: item.titleJp || '',
      contentCn: item.contentCn || '',
      contentEn: item.contentEn || '',
      contentJp: item.contentJp || '',
      image: item.image || '',
      category: metadata.category || '公告',
      date: metadata.date || new Date().toISOString().split('T')[0],
    });
    setShowEditor(true);
  };

  const handleSave = async () => {
    if (!formData.titleCn.trim()) {
      toast.warning('请填写中文标题');
      return;
    }

    setSaving(true);
    try {
      
      let imageValue: string | undefined;
      if (editingNews) {
        
        imageValue = formData.image.trim() ? formData.image : editingNews.image || undefined;
      } else {
        
        imageValue = formData.image.trim() || undefined;
      }

      const data = {
        type: 'NEWS' as const,
        slug: formData.slug || formData.titleCn.toLowerCase().replace(/\s+/g, '-'),
        titleCn: formData.titleCn,
        titleEn: formData.titleEn || undefined,
        titleJp: formData.titleJp || undefined,
        contentCn: formData.contentCn || undefined,
        contentEn: formData.contentEn || undefined,
        contentJp: formData.contentJp || undefined,
        image: imageValue,
        status: 'PUBLISHED' as const, 
        metadata: JSON.stringify({
          category: formData.category,
          date: formData.date,
        }),
      };

      if (editingNews) {
        await contentApi.updateContent(editingNews.id, data);
        toast.success('新闻已更新');
      } else {
        await contentApi.createContent(data);
        toast.success('新闻已创建');
      }
      setShowEditor(false);
      fetchNews();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (id: string) => {
    try {
      await contentApi.publishContent(id);
      toast.success('新闻已发布');
      fetchNews();
    } catch (error) {
      toast.error('发布失败');
    }
  };

  const handleUnpublish = async (id: string) => {
    try {
      await contentApi.unpublishContent(id);
      toast.success('新闻已下架');
      fetchNews();
    } catch (error) {
      toast.error('操作失败');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await contentApi.deleteContent(id);
      toast.success('新闻已删除');
      setDeleteConfirm(null);
      fetchNews();
    } catch (error) {
      toast.error('删除失败');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">新闻管理</h1>
          <p className="text-slate-500 mt-1">管理前台展示的新闻和公告</p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-medium"
        >
          <Plus className="w-4 h-4" />
          发布新闻
        </button>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="搜索新闻标题..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>
          <button
            onClick={fetchNews}
            disabled={loading}
            className="p-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <NewsList
        loading={loading}
        items={news?.items || []}
        onEdit={handleEdit}
        onDeleteRequest={setDeleteConfirm}
        onPublish={handlePublish}
        onUnpublish={handleUnpublish}
      />

      <NewsEditorModal
        open={showEditor}
        saving={saving}
        editingNews={editingNews}
        formData={formData}
        onFormChange={setFormData}
        categories={categories}
        onClose={() => setShowEditor(false)}
        onSave={handleSave}
      />

      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => deleteConfirm && handleDelete(deleteConfirm)}
        title="删除新闻"
        message="确定要删除这条新闻吗？此操作不可恢复。"
        confirmText="删除"
        type="danger"
      />
    </div>
  );
};

export default NewsManageView;

