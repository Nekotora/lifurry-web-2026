import React from 'react';

interface TicketHeaderProps {
  loading: boolean;
  saving: boolean;
  onRepair: () => void;
}

const TicketHeader: React.FC<TicketHeaderProps> = ({ loading, saving, onRepair }) => {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">票务管理</h1>
        <p className="text-slate-500 mt-1">配置前台票务页（活动信息 + 票务档位）</p>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onRepair}
          disabled={saving || loading}
          className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors font-medium text-sm disabled:opacity-50"
          title="修复历史脏数据（如 metadata 被 &quot; 转义导致解析失败）"
        >
          修复票务数据
        </button>
      </div>
    </div>
  );
};

export default TicketHeader;


