



import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  FileText,
  Eye,
  TrendingUp,
  Activity,
  RefreshCw,
  Newspaper,
  UserCircle,
  Ticket,
  Settings,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import { userApi, contentApi } from '../../services/api';
import { useToast } from '../../components/admin/ToastProvider';

interface DashboardViewProps {
  userRole: string;
  onNavigate: (view: string) => void;
}

const DashboardView: React.FC<DashboardViewProps> = ({ userRole, onNavigate }) => {
  const toast = useToast();
  const [userStats, setUserStats] = useState<{
    total: number;
    residents: number;
    admins: number;
    superAdmins: number;
    active: number;
    banned: number;
  } | null>(null);

  const [contentStats, setContentStats] = useState<{
    total: number;
    published: number;
    draft: number;
    byType: Record<string, number>;
  } | null>(null);

  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const [userResponse, contentResponse] = await Promise.all([
        userApi.getStats(),
        contentApi.getStats(),
      ]);

      if (userResponse.success) {
        setUserStats(userResponse.data);
      }
      if (contentResponse.success) {
        setContentStats(contentResponse.data);
      }
    } catch (error) {
      console.error('获取统计失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);


  const statCards = [
    {
      title: '总用户数',
      value: userStats?.total ?? 0,
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      title: '已发布内容',
      value: contentStats?.published ?? 0,
      icon: FileText,
      color: 'bg-emerald-500',
    },
    {
      title: '草稿内容',
      value: contentStats?.draft ?? 0,
      icon: Eye,
      color: 'bg-orange-500',
    },
    {
      title: '活跃用户',
      value: userStats?.active ?? 0,
      icon: TrendingUp,
      color: 'bg-purple-500',
    },
  ];

  const contentTypeLabels: Record<string, string> = {
    PAGE: '页面',
    NEWS: '新闻',
    RESIDENT: '嘉宾',
    TICKET: '票务',
    BANNER: '轮播图',
    CONFIG: '配置',
  };

  
  const quickActions = [
    {
      id: 'home',
      label: '主页模块',
      desc: '配置主页基础/嘉宾/主页票务',
      icon: Settings,
      color: 'orange',
    },
    {
      id: 'story',
      label: '世界观模块',
      desc: '管理世界观页面内容',
      icon: BookOpen,
      color: 'emerald',
    },
    {
      id: 'news',
      label: '城中快报',
      desc: '管理城中快报新闻内容',
      icon: Newspaper,
      color: 'blue',
    },
    {
      id: 'tickets',
      label: '票务大厅',
      desc: '管理票务档位与展示',
      icon: Ticket,
      color: 'purple',
    },
  ];

  const colorMap: Record<string, string> = {
    emerald: 'hover:border-emerald-300 hover:bg-emerald-50',
    blue: 'hover:border-blue-300 hover:bg-blue-50',
    purple: 'hover:border-purple-300 hover:bg-purple-50',
    orange: 'hover:border-orange-300 hover:bg-orange-50',
  };

  const iconColorMap: Record<string, string> = {
    emerald: 'text-emerald-500',
    blue: 'text-blue-500',
    purple: 'text-purple-500',
    orange: 'text-orange-500',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">控制台</h1>
          <p className="text-slate-500 mt-1">欢迎回来，查看狸想城的最新动态</p>
        </div>
        <button
          onClick={fetchStats}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          刷新
        </button>
      </div>


      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium">{stat.title}</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">
                  {loading ? '—' : stat.value.toLocaleString()}
                </p>
              </div>
              <div className={`p-3 rounded-xl ${stat.color}`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-500" />
            内容分布
          </h2>
          <div className="space-y-3">
            {contentStats?.byType &&
              Object.entries(contentStats.byType).map(([type, count]) => (
                <div key={type} className="flex items-center gap-4">
                  <span className="text-sm text-slate-600 w-20">
                    {contentTypeLabels[type] || type}
                  </span>
                  <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all"
                      style={{
                        width: `${(count / (contentStats?.total || 1)) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-medium text-slate-900 w-8">{count}</span>
                </div>
              ))}
            {(!contentStats?.byType || Object.keys(contentStats.byType).length === 0) && (
              <div className="text-center py-8">
                <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-slate-400 text-sm">暂无内容数据</p>
              </div>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" />
            用户分布
          </h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-emerald-50 rounded-xl">
              <p className="text-2xl font-bold text-emerald-600">
                {userStats?.residents ?? 0}
              </p>
              <p className="text-sm text-emerald-700 mt-1">居民</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <p className="text-2xl font-bold text-blue-600">
                {userStats?.admins ?? 0}
              </p>
              <p className="text-sm text-blue-700 mt-1">管理员</p>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-xl">
              <p className="text-2xl font-bold text-red-600">
                {userStats?.superAdmins ?? 0}
              </p>
              <p className="text-sm text-red-700 mt-1">超级管理员</p>
            </div>
          </div>

          {userStats && (
            <div className="mt-6 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">活跃用户</span>
                <span className="font-medium text-emerald-600">{userStats.active}</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-2">
                <span className="text-slate-500">封禁用户</span>
                <span className="font-medium text-red-600">{userStats.banned}</span>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm"
      >
        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-purple-500" />
          快速操作
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <button
              key={action.id}
              onClick={() => onNavigate(action.id)}
              className={`p-4 rounded-xl border border-slate-200 ${colorMap[action.color]} transition-all text-left group`}
            >
              <action.icon className={`w-8 h-8 ${iconColorMap[action.color]} mb-2 group-hover:scale-110 transition-transform`} />
              <p className="font-medium text-slate-900">{action.label}</p>
              <p className="text-sm text-slate-500">{action.desc}</p>
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default DashboardView;
