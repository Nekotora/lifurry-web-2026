import React, { useState, useEffect } from 'react';
import {
  Plus,
  RefreshCw,
  Search,
  Newspaper,
  Settings,
} from 'lucide-react';
import { contentApi, Content, PaginatedResponse } from '../../services/api';
import { useToast } from '../../components/admin/ToastProvider';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { safeParseJsonObject } from './shared/json';
import NewsEditorModal, { NewsFormData } from './news/components/NewsEditorModal';
import NewsList from './news/components/NewsList';
import NewsPageConfigSection from './pages/components/NewsPageConfigSection';
import type { NewsPageConfig } from './pages/types';
import { getDefaultNewsPageConfig } from './pages/types';

type TabType = 'manage' | 'config';

const NewsManageView: React.FC = () => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<TabType>('manage');

  // News management state
  const [news, setNews] = useState<PaginatedResponse<Content> | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showEditor, setShowEditor] = useState(false);
  const [editingNews, setEditingNews] = useState<Content | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Config state
  const [newsConfig, setNewsConfig] = useState<NewsPageConfig>(getDefaultNewsPageConfig());
  const [configLoading, setConfigLoading] = useState(false);
  const [configSaving, setConfigSaving] = useState(false);

  const [formData, setFormData] = useState<NewsFormData>({
    slug: '',
    titleCn: '',
    contentCn: '',
    image: '',
    category: '公告',
    date: new Date().toISOString().split('T')[0],
    showInTicketNotice: false,
  });

  // 从配置中获取分类列表
  const categories = newsConfig.categories.map(c => c.name);

  const fetchNews = async () => {
    if (!news) setLoading(true);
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

  const fetchConfig = async () => {
    setConfigLoading(true);
    try {
      const response = await contentApi.getContents({
        type: 'CONFIG',
        search: 'news-page-config',
        limit: 1,
      });

      if (response.success && response.data.items.length > 0) {
        const config = response.data.items[0];
        if (config.metadata) {
          const parsed = safeParseJsonObject(config.metadata);
          const defaultConfig = getDefaultNewsPageConfig();
          setNewsConfig({
            ...defaultConfig,
            ...parsed,
            categories: parsed.categories || defaultConfig.categories,
          });
        }
      }
    } catch (error) {
      console.error('加载新闻配置失败:', error);
    } finally {
      setConfigLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
    fetchConfig();
  }, []);

  const handleSearch = () => {
    fetchNews();
  };

  const handleCreate = () => {
    setEditingNews(null);
    setFormData({
      slug: '',
      titleCn: '',
      contentCn: '',
      image: '',
      category: newsConfig.defaultCategory || '公告',
      date: new Date().toISOString().split('T')[0],
      showInTicketNotice: false,
    });
    setShowEditor(true);
  };

  const handleEdit = (item: Content) => {
    setEditingNews(item);
    const metadata = safeParseJsonObject(item.metadata);
    setFormData({
      slug: item.slug,
      titleCn: item.titleCn,
      contentCn: item.contentCn || '',
      image: item.image || '',
      category: metadata.category || '公告',
      date: metadata.date || new Date().toISOString().split('T')[0],
      showInTicketNotice: metadata.showInTicketNotice || false,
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
        contentCn: formData.contentCn || undefined,
        image: imageValue,
        status: 'PUBLISHED' as const,
        metadata: JSON.stringify({
          category: formData.category,
          date: formData.date,
          showInTicketNotice: formData.showInTicketNotice,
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

  const saveConfig = async () => {
    setConfigSaving(true);
    try {
      const slug = 'news-page-config';
      const response = await contentApi.getContents({
        type: 'CONFIG',
        search: slug,
        limit: 1,
      });

      const configData = {
        type: 'CONFIG' as const,
        slug,
        titleCn: '城中快报页面配置',
        metadata: JSON.stringify(newsConfig),
        status: 'PUBLISHED' as const,
      };

      if (response.success && response.data.items.length > 0) {
        await contentApi.updateContent(response.data.items[0].id, configData);
      } else {
        await contentApi.createContent(configData);
      }

      toast.success('配置已保存');
    } catch (error) {
      console.error('保存配置失败:', error);
      toast.error('保存失败');
    } finally {
      setConfigSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with tabs */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">城中快报</h1>
          <p className="text-slate-500 mt-1">管理新闻内容和页面配置</p>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-2 border-b border-slate-200 pb-0">
        <button
          onClick={() => setActiveTab('manage')}
          className={`flex items-center gap-2 px-4 py-2.5 font-medium transition-colors border-b-2 -mb-[2px] ${
            activeTab === 'manage'
              ? 'text-orange-600 border-orange-500'
              : 'text-slate-500 border-transparent hover:text-slate-700'
          }`}
        >
          <Newspaper className="w-4 h-4" />
          新闻管理
        </button>
        <button
          onClick={() => setActiveTab('config')}
          className={`flex items-center gap-2 px-4 py-2.5 font-medium transition-colors border-b-2 -mb-[2px] ${
            activeTab === 'config'
              ? 'text-orange-600 border-orange-500'
              : 'text-slate-500 border-transparent hover:text-slate-700'
          }`}
        >
          <Settings className="w-4 h-4" />
          页面配置
        </button>
      </div>

      {activeTab === 'manage' ? (
        <>
          {/* News management toolbar */}
          <div className="flex items-center justify-between">
            <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex-1 mr-4">
              <div className="flex gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="搜索新闻标题..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-200"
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
            <button
              onClick={handleCreate}
              className="flex items-center gap-2 px-4 py-2.5 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors font-medium"
            >
              <Plus className="w-4 h-4" />
              发布新闻
            </button>
          </div>

          <NewsList
            loading={loading}
            items={news?.items || []}
            onEdit={handleEdit}
            onDeleteRequest={setDeleteConfirm}
            onPublish={handlePublish}
            onUnpublish={handleUnpublish}
          />
        </>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <NewsPageConfigSection
            value={newsConfig}
            onChange={setNewsConfig}
            saving={configSaving}
            onSave={saveConfig}
          />
        </div>
      )}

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
