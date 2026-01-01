



import React, { useState } from 'react';
import AdminLayout from './AdminLayout';
import DashboardView from './DashboardView';
import UsersView from './UsersView';
import MediaView from './MediaView';
import SettingsView from './SettingsView';
import NewsManageView from './NewsManageView';
import GuestManageView from './GuestManageView';
import TicketManageView from './TicketManageView';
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
  const [currentView, setCurrentView] = useState('dashboard');

  const handleLogout = () => {
    onLogout();
    onExit();
  };

  
  const handleQuickAction = (view: string) => {
    setCurrentView(view);
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView userRole={user.role} onNavigate={handleQuickAction} />;
      case 'users':
        return <UsersView currentUserRole={user.role} />;
      case 'media':
        return <MediaView />;
      case 'settings':
        return <SettingsView />;
      case 'news':
        return <NewsManageView />;
      case 'guests':
        return <GuestManageView />;
      case 'tickets':
        return <TicketManageView />;
      case 'pages':
        return <PageConfigView />;
      default:
        return <DashboardView userRole={user.role} onNavigate={handleQuickAction} />;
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
