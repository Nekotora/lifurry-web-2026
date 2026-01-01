



import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  Image,
  Trash2,
  RefreshCw,
  Grid,
  List,
  Search,
  Copy,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  Folder,
} from 'lucide-react';
import { uploadApi, Upload as UploadType, PaginatedResponse } from '../../services/api';

const MediaView: React.FC = () => {
  const [uploads, setUploads] = useState<PaginatedResponse<UploadType> | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFile, setSelectedFile] = useState<UploadType | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchUploads = async () => {
    setLoading(true);
    try {
      const response = await uploadApi.getUploads({
        page,
        limit: 20,
        search: search || undefined,
        category: category || undefined,
      });

      if (response.success) {
        setUploads(response.data);
      }
    } catch (error) {
      console.error('获取媒体列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUploads();
  }, [page, category]);

  const handleSearch = () => {
    setPage(1);
    fetchUploads();
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        await uploadApi.uploadFile(file);
      }
      fetchUploads();
    } catch (error) {
      alert(error instanceof Error ? error.message : '上传失败');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此文件吗？')) return;
    try {
      await uploadApi.deleteUpload(id);
      setSelectedFile(null);
      fetchUploads();
    } catch (error) {
      alert(error instanceof Error ? error.message : '删除失败');
    }
  };

  const handleCopyUrl = async (url: string) => {
    const fullUrl = window.location.origin + url;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 2000);
    } catch {
      alert('复制失败');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1024 / 1024).toFixed(1) + ' MB';
  };

  const categories = ['全部', '首页', '新闻', '嘉宾', '活动', '其他'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">媒体库</h1>
          <p className="text-slate-500 mt-1">管理网站的图片和文件</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-medium disabled:opacity-50"
          >
            {uploading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            上传图片
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="搜索文件名..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-300"
            />
          </div>
          <div className="flex items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat === '全部' ? '' : cat)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  (cat === '全部' && !category) || cat === category
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 border border-slate-200 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'grid' ? 'bg-slate-100' : ''
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'list' ? 'bg-slate-100' : ''
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center hover:border-emerald-300 hover:bg-emerald-50/50 transition-colors cursor-pointer"
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          e.currentTarget.classList.add('border-emerald-400', 'bg-emerald-50');
        }}
        onDragLeave={(e) => {
          e.currentTarget.classList.remove('border-emerald-400', 'bg-emerald-50');
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.currentTarget.classList.remove('border-emerald-400', 'bg-emerald-50');
          const files = e.dataTransfer.files;
          if (files.length > 0) {
            const input = fileInputRef.current;
            if (input) {
              const dataTransfer = new DataTransfer();
              Array.from(files).forEach((file) => dataTransfer.items.add(file));
              input.files = dataTransfer.files;
              input.dispatchEvent(new Event('change', { bubbles: true }));
            }
          }
        }}
      >
        <Image className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <p className="text-slate-600 font-medium">拖拽图片到这里，或点击选择文件</p>
        <p className="text-sm text-slate-400 mt-1">支持 JPG、PNG、GIF、WebP 格式，单个文件最大 5MB</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
          </div>
        ) : uploads?.items.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <Folder className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>媒体库为空，上传第一个文件吧</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="p-4 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {uploads?.items.map((file) => (
              <div
                key={file.id}
                onClick={() => setSelectedFile(file)}
                className={`aspect-square rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                  selectedFile?.id === file.id
                    ? 'border-emerald-500 ring-2 ring-emerald-200'
                    : 'border-transparent hover:border-slate-200'
                }`}
              >
                <img
                  src={file.url.startsWith('http') || file.url.startsWith('/') 
                    ? file.url 
                    : `/${file.url}`}
                  alt={file.alt || file.filename}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {uploads?.items.map((file) => (
              <div
                key={file.id}
                onClick={() => setSelectedFile(file)}
                className={`p-4 flex items-center gap-4 cursor-pointer transition-colors ${
                  selectedFile?.id === file.id ? 'bg-emerald-50' : 'hover:bg-slate-50'
                }`}
              >
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                  <img
                    src={file.url.startsWith('http') || file.url.startsWith('/') 
                      ? file.url 
                      : `/${file.url}`}
                    alt={file.alt || file.filename}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 truncate">{file.filename}</p>
                  <p className="text-sm text-slate-400">
                    {formatFileSize(file.size)} · {new Date(file.createdAt).toLocaleDateString('zh-CN')}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCopyUrl(file.url);
                  }}
                  className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                >
                  {copiedUrl === file.url ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(file.id);
                  }}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {uploads && uploads.totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
            <p className="text-sm text-slate-500">
              共 {uploads.total} 个文件，第 {uploads.page} / {uploads.totalPages} 页
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(uploads.totalPages, p + 1))}
                disabled={page === uploads.totalPages}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedFile && (
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className="fixed right-0 top-0 bottom-0 w-80 bg-white border-l border-slate-200 shadow-xl z-50 flex flex-col"
          >
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">文件详情</h3>
              <button
                onClick={() => setSelectedFile(null)}
                className="p-2 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="aspect-video rounded-xl overflow-hidden bg-slate-100">
                <img
                  src={selectedFile.url}
                  alt=""
                  className="w-full h-full object-contain"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">文件名</label>
                <p className="text-slate-900 mt-1 break-all">{selectedFile.filename}</p>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">大小</label>
                <p className="text-slate-900 mt-1">{formatFileSize(selectedFile.size)}</p>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">类型</label>
                <p className="text-slate-900 mt-1">{selectedFile.mimeType}</p>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">上传时间</label>
                <p className="text-slate-900 mt-1">
                  {new Date(selectedFile.createdAt).toLocaleString('zh-CN')}
                </p>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">URL</label>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="text"
                    value={selectedFile.url}
                    readOnly
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-600"
                  />
                  <button
                    onClick={() => handleCopyUrl(selectedFile.url)}
                    className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors"
                  >
                    {copiedUrl === selectedFile.url ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100">
              <button
                onClick={() => handleDelete(selectedFile.id)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors font-medium"
              >
                <Trash2 className="w-4 h-4" />
                删除文件
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MediaView;

