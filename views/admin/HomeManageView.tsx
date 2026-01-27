import React, { useState } from 'react';
import { Home, UserCircle, Ticket } from 'lucide-react';
import PageConfigView from './PageConfigView';
import GuestManageView from './GuestManageView';
import HomeTicketView from './HomeTicketView';

const tabs = [
  { id: 'base', label: '主页基础', icon: Home },
  { id: 'guests', label: '嘉宾模块', icon: UserCircle },
  { id: 'tickets', label: '主页票务', icon: Ticket },
];

const HomeManageView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('base');

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
        <Home className="w-5 h-5 text-emerald-500" />
        主页模块
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-2 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-emerald-50 text-emerald-700'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'base' && <PageConfigView />}
      {activeTab === 'guests' && <GuestManageView />}
      {activeTab === 'tickets' && <HomeTicketView />}
    </div>
  );
};

export default HomeManageView;
