



import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  Image,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Shield,
  Bell,
  Newspaper,
  UserCircle,
  Ticket,
  Home,
  ExternalLink,
} from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
  currentView: string;
  onNavigate: (view: string) => void;
  user: {
    name: string;
    email: string;
    role: string;
    avatar?: string;
  };
  onLogout: () => void;
  onExit: () => void;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  currentView,
  onNavigate,
  user,
  onLogout,
  onExit,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuGroups = [
    {
      title: '概览',
      items: [
        { id: 'dashboard', label: '概览', icon: LayoutDashboard },
      ],
    },
    {
      title: '前台内容',
      items: [
        { id: 'news', label: '新闻（新闻页）', icon: Newspaper },
        { id: 'guests', label: '嘉宾（首页/世界观）', icon: UserCircle },
        { id: 'tickets', label: '票务（票务大厅）', icon: Ticket },
        { id: 'pages', label: '首页/世界观/页脚', icon: Home },
        { id: 'media', label: '媒体库', icon: Image },
      ],
    },
    {
      title: '系统管理',
      items: [
        { id: 'users', label: '用户', icon: Users, adminOnly: true },
        { id: 'settings', label: '站点设置', icon: Settings, adminOnly: true },
      ],
    },
  ];

  const filteredMenuGroups = menuGroups.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      if (item.superAdminOnly && user.role !== 'SUPER_ADMIN') return false;
      if (item.adminOnly && user.role === 'RESIDENT') return false;
      return true;
    }),
  })).filter((group) => group.items.length > 0);

  const getRoleBadge = () => {
    switch (user.role) {
      case 'SUPER_ADMIN':
        return { label: '超级管理员', color: 'bg-red-500' };
      case 'ADMIN':
        return { label: '管理员', color: 'bg-blue-500' };
      default:
        return { label: '居民', color: 'bg-emerald-500' };
    }
  };

  const roleBadge = getRoleBadge();

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <>
      <div className="h-16 flex items-center px-6 border-b border-slate-800">
        <motion.div
          initial={false}
          animate={{ opacity: sidebarOpen || isMobile ? 1 : 0 }}
          className="flex items-center gap-3"
        >
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl flex items-center justify-center font-black text-lg">
            狸
          </div>
          {(sidebarOpen || isMobile) && (
            <span className="text-lg font-bold tracking-wider">狸想城后台</span>
          )}
        </motion.div>
        {!isMobile && (
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="ml-auto p-2 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <ChevronRight
              className={`w-5 h-5 transition-transform ${sidebarOpen ? 'rotate-180' : ''}`}
            />
          </button>
        )}
        {isMobile && (
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="ml-auto p-2 hover:bg-slate-800 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        {filteredMenuGroups.map((group, groupIndex) => (
          <div key={group.title} className={groupIndex > 0 ? 'mt-4' : ''}>
            {(sidebarOpen || isMobile) && (
              <p className="px-6 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {group.title}
              </p>
            )}
            <ul className="space-y-1 px-3">
              {group.items.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => {
                      onNavigate(item.id);
                      if (isMobile) setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      currentView === item.id
                        ? 'bg-emerald-500 text-white'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <item.icon className="w-5 h-5 flex-shrink-0" />
                    {(sidebarOpen || isMobile) && (
                      <span className="font-medium">{item.label}</span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {(sidebarOpen || isMobile) && (
        <div className="px-4 py-3 border-t border-slate-800">
          <button
            onClick={onExit}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white rounded-xl transition-colors text-sm font-medium"
          >
            <ExternalLink className="w-4 h-4" />
            返回前台
          </button>
        </div>
      )}

      <div className="p-4 border-t border-slate-800">
        <div className={`flex items-center gap-3 ${(sidebarOpen || isMobile) ? '' : 'justify-center'}`}>
          <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center text-emerald-400">
            {user.avatar ? (
              <img src={user.avatar} alt="" className="w-full h-full rounded-full object-cover" />
            ) : (
              <span className="font-bold">{user.name[0]}</span>
            )}
          </div>
          {(sidebarOpen || isMobile) && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${roleBadge.color}`}>
                {roleBadge.label}
              </span>
            </div>
          )}
          {(sidebarOpen || isMobile) && (
            <button
              onClick={onLogout}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-red-400"
              title="退出登录"
            >
              <LogOut className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 280 : 80 }}
        className="hidden lg:flex flex-col bg-slate-900 text-white fixed h-full z-40"
      >
        <SidebarContent />
      </motion.aside>

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 bg-black/50 z-40"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              className="lg:hidden fixed inset-y-0 left-0 w-72 bg-slate-900 text-white z-50 flex flex-col"
            >
              <SidebarContent isMobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className={`flex-1 ${sidebarOpen ? 'lg:ml-[280px]' : 'lg:ml-20'} transition-all`}>
        <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-30 flex items-center px-6 gap-4">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-2 hover:bg-slate-100 rounded-lg"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex-1" />

          <button className="p-2 hover:bg-slate-100 rounded-lg relative">
            <Bell className="w-5 h-5 text-slate-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          <div className="hidden sm:flex items-center gap-2 text-sm text-slate-500">
            <Shield className="w-4 h-4 text-emerald-500" />
            <span>安全连接</span>
          </div>
        </header>

        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
