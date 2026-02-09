



import React, { useState, useRef } from 'react';
import AdminLayout from './AdminLayout';
import NewsManageView from './NewsManageView';
import HomeTicketView from './HomeTicketView';
import HomeManageView from './HomeManageView';
import StoryPageView from './StoryPageView';
import ToastProvider from '../../components/admin/ToastProvider';

interface AdminViewProps {
  user: {
    name: string;
    email: string;
    role: string;
    avatar?: string;
  };
  onLogout: () => void;
  onExit: () => void;
}

const AdminView: React.FC<AdminViewProps> = ({ user, onLogout, onExit }) => {
  const [currentView, setCurrentView] = useState('home');
  const mountedViews = useRef(new Set<string>(['home']));

  const handleNavigate = (view: string) => {
    mountedViews.current.add(view);
    setCurrentView(view);
  };

  const handleLogout = () => {
    onLogout();
    onExit();
  };

  return (
    <ToastProvider>
      <AdminLayout
        currentView={currentView}
        onNavigate={handleNavigate}
        user={user}
        onLogout={handleLogout}
        onExit={onExit}
      >
        <div style={{ display: currentView === 'home' ? 'block' : 'none' }}>
          <HomeManageView />
        </div>
        {mountedViews.current.has('story') && (
          <div style={{ display: currentView === 'story' ? 'block' : 'none' }}>
            <StoryPageView />
          </div>
        )}
        {mountedViews.current.has('news') && (
          <div style={{ display: currentView === 'news' ? 'block' : 'none' }}>
            <NewsManageView />
          </div>
        )}
        {mountedViews.current.has('tickets') && (
          <div style={{ display: currentView === 'tickets' ? 'block' : 'none' }}>
            <HomeTicketView />
          </div>
        )}
      </AdminLayout>
    </ToastProvider>
  );
};

export default AdminView;
