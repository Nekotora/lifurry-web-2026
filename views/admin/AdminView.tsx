



import React, { useState } from 'react';
import AdminLayout from './AdminLayout';
import NewsManageView from './NewsManageView';
import GuestManageView from './GuestManageView';
import HomeTicketView from './HomeTicketView';
import PageConfigView from './PageConfigView';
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
  const [currentView, setCurrentView] = useState('pages');

  const handleLogout = () => {
    onLogout();
    onExit();
  };

  
  const renderView = () => {
    switch (currentView) {
      case 'news':
        return <NewsManageView />;
      case 'guests':
        return <GuestManageView />;
      case 'tickets':
        return <HomeTicketView />;
      case 'pages':
        return <PageConfigView />;
      default:
        return <PageConfigView />;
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
