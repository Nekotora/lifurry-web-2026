



import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  ChevronDown,
  MoreVertical,
  Shield,
  ShieldCheck,
  ShieldX,
  Ban,
  UserCheck,
  Trash2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { userApi, User, PaginatedResponse } from '../../services/api';

interface UsersViewProps {
  currentUserRole: string;
}

const UsersView: React.FC<UsersViewProps> = ({ currentUserRole }) => {
  const [users, setUsers] = useState<PaginatedResponse<User> | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showActionMenu, setShowActionMenu] = useState<string | null>(null);

  const fetchUsers = async () => {
    if (!users) setLoading(true);
    try {
      const response = await userApi.getUsers({
        page,
        limit: 10,
        search: search || undefined,
        role: roleFilter || undefined,
        status: statusFilter || undefined,
      });

      if (response.success) {
        setUsers(response.data);
      }
    } catch (error) {
      console.error('获取用户列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, roleFilter, statusFilter]);

  const handleSearch = () => {
    setPage(1);
    fetchUsers();
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await userApi.updateRole(userId, newRole);
      fetchUsers();
    } catch (error) {
      alert(error instanceof Error ? error.message : '操作失败');
    }
    setShowActionMenu(null);
  };

  const handleBanUser = async (userId: string) => {
    if (!confirm('确定要封禁此用户吗？')) return;
    try {
      await userApi.banUser(userId);
      fetchUsers();
    } catch (error) {
      alert(error instanceof Error ? error.message : '操作失败');
    }
    setShowActionMenu(null);
  };

  const handleUnbanUser = async (userId: string) => {
    try {
      await userApi.unbanUser(userId);
      fetchUsers();
    } catch (error) {
      alert(error instanceof Error ? error.message : '操作失败');
    }
    setShowActionMenu(null);
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return { label: '超级管理员', color: 'bg-red-100 text-red-700', icon: ShieldCheck };
      case 'ADMIN':
        return { label: '管理员', color: 'bg-blue-100 text-blue-700', icon: Shield };
      default:
        return { label: '居民', color: 'bg-emerald-100 text-emerald-700', icon: Shield };
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return { label: '活跃', color: 'bg-green-100 text-green-700' };
      case 'BANNED':
        return { label: '封禁', color: 'bg-red-100 text-red-700' };
      case 'INACTIVE':
        return { label: '未激活', color: 'bg-gray-100 text-gray-700' };
      default:
        return { label: status, color: 'bg-gray-100 text-gray-700' };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">用户管理</h1>
          <p className="text-slate-500 mt-1">管理狸想城的所有居民</p>
        </div>
        <button
          onClick={fetchUsers}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          刷新
        </button>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="搜索用户名、邮箱或手机号..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-300"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-colors ${
              showFilters
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Filter className="w-4 h-4" />
            筛选
            <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
          <button
            onClick={handleSearch}
            className="px-6 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-medium"
          >
            搜索
          </button>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap gap-4 pt-4 mt-4 border-t border-slate-100">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                >
                  <option value="">所有角色</option>
                  <option value="RESIDENT">居民</option>
                  <option value="ADMIN">管理员</option>
                  <option value="SUPER_ADMIN">超级管理员</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                >
                  <option value="">所有状态</option>
                  <option value="ACTIVE">活跃</option>
                  <option value="BANNED">封禁</option>
                  <option value="INACTIVE">未激活</option>
                </select>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
          </div>
        ) : users?.items.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <p>暂无用户数据</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-6 py-4 text-sm font-medium text-slate-500">用户</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-slate-500">邮箱</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-slate-500">角色</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-slate-500">状态</th>
                  <th className="text-left px-6 py-4 text-sm font-medium text-slate-500">注册时间</th>
                  <th className="text-right px-6 py-4 text-sm font-medium text-slate-500">操作</th>
                </tr>
              </thead>
              <tbody>
                {users?.items.map((user) => {
                  const roleBadge = getRoleBadge(user.role);
                  const statusBadge = getStatusBadge(user.status);
                  const RoleIcon = roleBadge.icon;

                  return (
                    <tr key={user.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 font-medium">
                            {user.avatar ? (
                              <img src={user.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                            ) : (
                              user.name[0]
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{user.name}</p>
                            {user.phone && <p className="text-sm text-slate-400">{user.phone}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{user.email}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${roleBadge.color}`}>
                          <RoleIcon className="w-3 h-3" />
                          {roleBadge.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${statusBadge.color}`}>
                          {statusBadge.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-sm">
                        {new Date(user.createdAt).toLocaleDateString('zh-CN')}
                      </td>
                      <td className="px-6 py-4 text-right relative">
                        <button
                          onClick={() => setShowActionMenu(showActionMenu === user.id ? null : user.id)}
                          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          <MoreVertical className="w-4 h-4 text-slate-400" />
                        </button>

                        <AnimatePresence>
                          {showActionMenu === user.id && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.95 }}
                              className="absolute right-6 top-full mt-1 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-2 z-10"
                            >
                              {currentUserRole === 'SUPER_ADMIN' && user.role !== 'SUPER_ADMIN' && (
                                <>
                                  {user.role === 'RESIDENT' && (
                                    <button
                                      onClick={() => handleRoleChange(user.id, 'ADMIN')}
                                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                                    >
                                      <ShieldCheck className="w-4 h-4 text-blue-500" />
                                      升级为管理员
                                    </button>
                                  )}
                                  {user.role === 'ADMIN' && (
                                    <button
                                      onClick={() => handleRoleChange(user.id, 'RESIDENT')}
                                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                                    >
                                      <ShieldX className="w-4 h-4 text-gray-500" />
                                      降级为居民
                                    </button>
                                  )}
                                </>
                              )}
                              {user.status === 'ACTIVE' ? (
                                <button
                                  onClick={() => handleBanUser(user.id)}
                                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                >
                                  <Ban className="w-4 h-4" />
                                  封禁用户
                                </button>
                              ) : user.status === 'BANNED' ? (
                                <button
                                  onClick={() => handleUnbanUser(user.id)}
                                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-emerald-600 hover:bg-emerald-50"
                                >
                                  <UserCheck className="w-4 h-4" />
                                  解除封禁
                                </button>
                              ) : null}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {users && users.totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
            <p className="text-sm text-slate-500">
              共 {users.total} 条记录，第 {users.page} / {users.totalPages} 页
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(users.totalPages, p + 1))}
                disabled={page === users.totalPages}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UsersView;

