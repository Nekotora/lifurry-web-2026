import React from 'react';
import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import { SiteSettings } from '../types';

interface BasicTabProps {
  settings: SiteSettings;
  updateSettings: <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => void;
}

const BasicTab: React.FC<BasicTabProps> = ({ settings, updateSettings }) => {
  return (
    <>
      <div>
        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Globe className="w-5 h-5 text-emerald-500" />
          网站基本信息
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">网站名称（中文）</label>
            <input
              type="text"
              value={settings.siteName.cn}
              onChange={(e) =>
                updateSettings('siteName', {
                  ...settings.siteName,
                  cn: e.target.value,
                })
              }
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">网站名称（英文）</label>
              <input
                type="text"
                value={settings.siteName.en}
                onChange={(e) =>
                  updateSettings('siteName', {
                    ...settings.siteName,
                    en: e.target.value,
                  })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">网站名称（日文）</label>
              <input
                type="text"
                value={settings.siteName.jp}
                onChange={(e) =>
                  updateSettings('siteName', {
                    ...settings.siteName,
                    jp: e.target.value,
                  })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">网站描述/标语（中文）</label>
            <textarea
              value={settings.siteDescription.cn}
              onChange={(e) =>
                updateSettings('siteDescription', {
                  ...settings.siteDescription,
                  cn: e.target.value,
                })
              }
              rows={2}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 resize-none"
            />
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-slate-100">
        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Mail className="w-5 h-5 text-emerald-500" />
          联系方式
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              <Mail className="w-4 h-4 inline mr-1" />
              联系邮箱
            </label>
            <input
              type="email"
              value={settings.contact.email}
              onChange={(e) =>
                updateSettings('contact', {
                  ...settings.contact,
                  email: e.target.value,
                })
              }
              placeholder="contact@example.com"
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              <Phone className="w-4 h-4 inline mr-1" />
              联系电话
            </label>
            <input
              type="text"
              value={settings.contact.phone}
              onChange={(e) =>
                updateSettings('contact', {
                  ...settings.contact,
                  phone: e.target.value,
                })
              }
              placeholder="+86 ..."
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              <MapPin className="w-4 h-4 inline mr-1" />
              地址
            </label>
            <input
              type="text"
              value={settings.contact.address}
              onChange={(e) =>
                updateSettings('contact', {
                  ...settings.contact,
                  address: e.target.value,
                })
              }
              placeholder="上海市..."
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">备案号</label>
            <input
              type="text"
              value={settings.icp}
              onChange={(e) => updateSettings('icp', e.target.value)}
              placeholder="沪ICP备xxxxxxxx号"
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default BasicTab;


