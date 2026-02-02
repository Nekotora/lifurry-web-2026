/**
 * @deprecated 此票务设置标签页需要根据新的 Pencil 前端设计进行重写。
 * 前端 TicketView.tsx 已全面更新为 2026 接触季版本。
 */
import React from 'react';
import { ExternalLink } from 'lucide-react';
import { SiteSettings } from '../types';

interface TicketTabProps {
  settings: SiteSettings;
  updateSettings: <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => void;
}

const TicketTab: React.FC<TicketTabProps> = ({ settings, updateSettings }) => {
  return (
    <>
      <div>
        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <ExternalLink className="w-5 h-5 text-emerald-500" />
          购票链接配置
        </h3>
        <p className="text-sm text-slate-500 mb-6">配置首页和票务页面的购票按钮跳转链接</p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">主购票链接</label>
            <input
              type="url"
              value={settings.ticketLinks.primary}
              onChange={(e) =>
                updateSettings('ticketLinks', {
                  ...settings.ticketLinks,
                  primary: e.target.value,
                })
              }
              placeholder="https://..."//..."
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
            <p className="text-xs text-slate-400 mt-1">用于首页“立即购票”按钮</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">备用购票链接</label>
            <input
              type="url"
              value={settings.ticketLinks.secondary}
              onChange={(e) =>
                updateSettings('ticketLinks', {
                  ...settings.ticketLinks,
                  secondary: e.target.value,
                })
              }
              placeholder="https://..."
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
            <p className="text-xs text-slate-400 mt-1">可用于票务页面的第二个购票入口</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">按钮文字</label>
            <input
              type="text"
              value={settings.ticketLinks.label}
              onChange={(e) =>
                updateSettings('ticketLinks', {
                  ...settings.ticketLinks,
                  label: e.target.value,
                })
              }
              placeholder="立即购票"
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>
        </div>
      </div>

      {settings.ticketLinks.primary && (
        <div className="p-4 bg-slate-50 rounded-xl">
          <p className="text-sm font-medium text-slate-700 mb-3">链接预览</p>
          <a
            href={settings.ticketLinks.primary}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            {settings.ticketLinks.label || '立即购票'}
          </a>
        </div>
      )}
    </>
  );
};

export default TicketTab;


