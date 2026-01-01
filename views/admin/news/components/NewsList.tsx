import React from 'react';
import { Calendar, Edit, Eye, EyeOff, Newspaper, Tag, Trash2 } from 'lucide-react';
import type { Content } from '../../../../services/api';
import { safeParseJsonObject } from '../../shared/json';
import { normalizeImageUrl } from '../../shared/image';

interface NewsListProps {
  loading: boolean;
  items: Content[];
  onEdit: (item: Content) => void;
  onDeleteRequest: (id: string) => void;
  onPublish: (id: string) => void;
  onUnpublish: (id: string) => void;
}

const NewsList: React.FC<NewsListProps> = ({
  loading,
  items,
  onEdit,
  onDeleteRequest,
  onPublish,
  onUnpublish,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Newspaper className="w-8 h-8 text-emerald-500 animate-pulse" />
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <Newspaper className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>暂无新闻，点击上方按钮发布第一条</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {items.map((item) => {
            const metadata = safeParseJsonObject(item.metadata);
            return (
              <div key={item.id} className="p-6 hover:bg-slate-50 transition-colors flex items-start gap-4">
                <div className="w-32 h-24 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
                  {item.image ? (
                    <img
                      src={normalizeImageUrl(item.image)}
                      alt=""
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <Newspaper className="w-8 h-8" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-xs rounded-full font-medium">
                      {metadata.category || '公告'}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-xs rounded-full ${
                        item.status === 'PUBLISHED'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {item.status === 'PUBLISHED' ? '已发布' : '草稿'}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 truncate">{item.titleCn}</h3>
                  <p className="text-sm text-slate-500 mt-1 line-clamp-2">{item.contentCn || '—'}</p>

                  <div className="flex items-center gap-4 text-xs text-slate-400 mt-3">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {metadata.date || '—'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Tag className="w-3 h-3" />
                      {item.slug}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {item.status === 'PUBLISHED' ? (
                    <button
                      onClick={() => onUnpublish(item.id)}
                      className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                      title="下架"
                    >
                      <EyeOff className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => onPublish(item.id)}
                      className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                      title="发布"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    onClick={() => onEdit(item)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="编辑"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteRequest(item.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="删除"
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
  );
};

export default NewsList;


