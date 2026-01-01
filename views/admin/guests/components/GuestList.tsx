import React from 'react';
import { ArrowDown, ArrowUp, Edit, Eye, EyeOff, Link, RefreshCw, UserCircle, Trash2 } from 'lucide-react';
import type { Content } from '../../../../services/api';
import { safeParseJsonObject } from '../../shared/json';
import { normalizeImageUrl } from '../../shared/image';

interface GuestListProps {
  loading: boolean;
  items: Content[];
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onPublish: (id: string) => void;
  onUnpublish: (id: string) => void;
  onEdit: (item: Content) => void;
  onDeleteRequest: (id: string) => void;
}

const GuestList: React.FC<GuestListProps> = ({
  loading,
  items,
  onMoveUp,
  onMoveDown,
  onPublish,
  onUnpublish,
  onEdit,
  onDeleteRequest,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <UserCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>暂无嘉宾，点击上方按钮添加</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {items.map((item, index) => {
            const metadata = safeParseJsonObject(item.metadata);
            return (
              <div key={item.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center gap-4">
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => onMoveUp(index)}
                    disabled={index === 0}
                    className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onMoveDown(index)}
                    disabled={index === items.length - 1}
                    className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>

                <div className="w-16 h-16 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
                  {item.image ? (
                    <img src={normalizeImageUrl(item.image)} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <UserCircle className="w-8 h-8" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-slate-900">{item.titleCn}</h3>
                    <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-xs rounded-full">
                      {metadata.category?.cn || '特邀嘉宾'}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-xs rounded-full ${
                        item.status === 'PUBLISHED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {item.status === 'PUBLISHED' ? '展示中' : '隐藏'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500">{metadata.role?.cn || '—'}</p>
                  {metadata.bilibili && (
                    <a
                      href={metadata.bilibili}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-500 hover:underline flex items-center gap-1 mt-1"
                    >
                      <Link className="w-3 h-3" /> Bilibili
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {item.status === 'DRAFT' ? (
                    <button
                      onClick={() => onPublish(item.id)}
                      className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                      title="发布"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => onUnpublish(item.id)}
                      className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                      title="隐藏"
                    >
                      <EyeOff className="w-4 h-4" />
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

export default GuestList;


