import React from 'react';
import { Share2 } from 'lucide-react';
import { SiteSettings } from '../types';

interface SocialTabProps {
  settings: SiteSettings;
  updateSettings: <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => void;
}

const SocialTab: React.FC<SocialTabProps> = ({ settings, updateSettings }) => {
  return (
    <>
      <div>
        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Share2 className="w-5 h-5 text-emerald-500" />
          社交媒体链接
        </h3>
        <p className="text-sm text-slate-500 mb-6">配置页脚显示的社交媒体链接，留空则不显示对应图标</p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Bilibili 空间</label>
            <input
              type="url"
              value={settings.socialLinks.bilibili}
              onChange={(e) =>
                updateSettings('socialLinks', {
                  ...settings.socialLinks,
                  bilibili: e.target.value,
                })
              }
              placeholder="https://..."//space.bilibili.com/..."
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">微博主页</label>
            <input
              type="url"
              value={settings.socialLinks.weibo}
              onChange={(e) =>
                updateSettings('socialLinks', {
                  ...settings.socialLinks,
                  weibo: e.target.value,
                })
              }
              placeholder="https://..."
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Twitter/X</label>
            <input
              type="url"
              value={settings.socialLinks.twitter}
              onChange={(e) =>
                updateSettings('socialLinks', {
                  ...settings.socialLinks,
                  twitter: e.target.value,
                })
              }
              placeholder="https://..."//twitter.com/..."
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">QQ群号</label>
            <input
              type="text"
              value={settings.socialLinks.qq}
              onChange={(e) =>
                updateSettings('socialLinks', {
                  ...settings.socialLinks,
                  qq: e.target.value,
                })
              }
              placeholder="123456789"
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">微信公众号</label>
            <input
              type="text"
              value={settings.socialLinks.wechat}
              onChange={(e) =>
                updateSettings('socialLinks', {
                  ...settings.socialLinks,
                  wechat: e.target.value,
                })
              }
              placeholder="公众号名称或ID"
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default SocialTab;


