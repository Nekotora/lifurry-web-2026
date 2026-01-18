import React from 'react';
import AdminView from './views/admin/AdminView';
import { canAccessLocalAdmin } from './utils/localAccess';

const DEFAULT_FRONT_URL = 'http://localhost:3000';

const AdminApp: React.FC = () => {
  const allowAdmin = canAccessLocalAdmin();
  const frontUrl = (import.meta as any).env?.VITE_FRONT_URL || DEFAULT_FRONT_URL;
  const localUser = {
    name: '本地管理员',
    email: 'local@localhost',
    role: 'ADMIN',
    avatar: undefined as string | undefined,
  };

  const handleExit = () => {
    window.location.href = frontUrl;
  };

  if (!allowAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-emerald-900/70 px-6 text-center">
        <p className="font-bold">后台仅允许本地访问</p>
        <p className="text-sm text-emerald-900/50">
          请在本机通过 http://localhost 访问后台页面。
        </p>
        <button
          className="px-4 py-2 rounded-xl bg-emerald-900 text-white"
          onClick={handleExit}
        >
          返回前台
        </button>
      </div>
    );
  }

  return (
    <AdminView
      user={localUser}
      onLogout={handleExit}
      onExit={handleExit}
    />
  );
};

export default AdminApp;


