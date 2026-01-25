



import React, { useState } from 'react';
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

  const handleLogout = () => {
    onLogout();
    onExit();
  };

  
  const renderView = () => {
    switch (currentView) {
      case 'home':
        return <HomeManageView />;
      case 'story':
        return <StoryPageView />;
      case 'news':
        return <NewsManageView />;
      case 'tickets':
        return <HomeTicketView />;
      default:
        return <HomeManageView />;
    }
  };

  return (
    <ToastProvider>
      <AdminLayout
        currentView={currentView}
        onNavigate={setCurrentView}
        user={user}
        onLogout={handleLogout}
        onExit={onExit}
      >
        {renderView()}
      </AdminLayout>
    </ToastProvider>
  );
};

export default AdminView;
