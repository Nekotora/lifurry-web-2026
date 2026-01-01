import React from 'react';
import { Calendar, MapPin, Save } from 'lucide-react';
import ImageUpload from '../../../../components/admin/ImageUpload';
import { EventInfo } from '../types';

interface EventInfoPanelProps {
  value: EventInfo;
  onChange: (next: EventInfo) => void;
  saving: boolean;
  onSave: () => void;
}

const EventInfoPanel: React.FC<EventInfoPanelProps> = ({ value, onChange, saving, onSave }) => {
  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">活动季标识</label>
          <input
            type="text"
            value={value.season}
            onChange={(e) => onChange({ ...value, season: e.target.value })}
            placeholder="LIFURRY 2025"
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">活动标题</label>
          <input
            type="text"
            value={value.title}
            onChange={(e) => onChange({ ...value, title: e.target.value })}
            placeholder="狸想城·2025接触季"
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">活动引言</label>
        <input
          type="text"
          value={value.quote}
          onChange={(e) => onChange({ ...value, quote: e.target.value })}
          placeholder='"在被绿意吞噬的旧剧场里..."'
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
        />
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            <Calendar className="w-4 h-4 inline mr-1" />
            活动日期
          </label>
          <input
            type="text"
            value={value.date}
            onChange={(e) => onChange({ ...value, date: e.target.value })}
            placeholder="2025年5月1日 - 5月4日"
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">活动时长</label>
          <input
            type="text"
            value={value.duration}
            onChange={(e) => onChange({ ...value, duration: e.target.value })}
            placeholder="四天三晚"
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            <MapPin className="w-4 h-4 inline mr-1" />
            活动地点
          </label>
          <input
            type="text"
            value={value.location}
            onChange={(e) => onChange({ ...value, location: e.target.value })}
            placeholder="上海中庚聚龙酒店"
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">详细地址</label>
          <input
            type="text"
            value={value.address}
            onChange={(e) => onChange({ ...value, address: e.target.value })}
            placeholder="上海市闵行区闵虹路80号"
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">活动封面图</label>
        <ImageUpload
          value={value.image || ''}
          onChange={(url) => onChange({ ...value, image: url })}
          placeholder="上传活动封面图"
          aspectRatio="4/3"
          category="活动"
        />
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          onClick={onSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-medium disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? '保存中...' : '保存活动信息'}
        </button>
      </div>
    </div>
  );
};

export default EventInfoPanel;


