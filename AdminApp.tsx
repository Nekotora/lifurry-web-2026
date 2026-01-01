import React, { useEffect, useMemo, useState } from 'react';
import AdminView from './views/admin/AdminView';
import AuthModal from './components/AuthModal';
import { authApi, User } from './services/api';
import { translations } from './i18n';
import { Language } from './types';

const DEFAULT_FRONT_URL = 'http://localhost:3000';

const AdminApp: React.FC = () => {
  const [lang, setLang] = useState<Language>('cn');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAuth, setShowAuth] = useState(false);

  const t = useMemo(() => translations[lang], [lang]);

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  const frontUrl = (import.meta as any).env?.VITE_FRONT_URL || DEFAULT_FRONT_URL;

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        const res = await authApi.getCurrentUser();
        if (res.success && res.data) {
          setUser(res.data);
          setShowAuth(false);
        } else {
          setUser(null);
          setShowAuth(true);
        }
      } catch {
        setUser(null);
        setShowAuth(true);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleLogin = async (phone: string, password: string) => {
    const identifier = phone.startsWith('+') ? phone : `+86${phone}`;
    const res = await authApi.login(identifier, password);
    if (res.success && res.data?.user) {
      setUser(res.data.user);
      setShowAuth(false);
      return true;
    }
    return false;
  };

  const handleRegister = async (data: { phone: string; password: string; name: string }) => {
    const phone = data.phone.startsWith('+') ? data.phone : `+86${data.phone}`;
    const res = await authApi.register({ ...data, phone });
    if (res.success && res.data?.user) {
      setUser(res.data.user);
      setShowAuth(false);
      return true;
    }
    return false;
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      setShowAuth(true);
    }
  };

  const handleExit = () => {
    window.location.href = frontUrl;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-emerald-900/60">
        加载中...
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <div className="min-h-screen flex items-center justify-center text-emerald-900/60">
          请登录后进入后台
        </div>
        <AuthModal
          isOpen={showAuth}
          onClose={() => setShowAuth(false)}
          t={t}
          lang={lang}
          onLogin={handleLogin}
          onRegister={handleRegister}
        />
      </>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-emerald-900/70 px-6 text-center">
        <p className="font-bold">当前账号无后台权限</p>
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
      user={{
        name: user.name,
        email: user.email || '',
        role: user.role,
        avatar: user.avatar,
      }}
      onLogout={handleLogout}
      onExit={handleExit}
    />
  );
};

export default AdminApp;


