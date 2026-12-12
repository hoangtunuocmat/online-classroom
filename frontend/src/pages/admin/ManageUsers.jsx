import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axiosClient from '../../api/axiosClient';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import { AnimatedCounter } from '../../components/MotionPrimitives';
import { AnimatedDonutChart } from '../../components/Charts';
import { Users, Search, Lock, Unlock, Trash2, BookOpen, GraduationCap, FileCheck } from 'lucide-react';

const ManageUsers = () => {
  const { toast, confirm } = useToast();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [togglingId, setTogglingId] = useState(null);

  const fetchUsers = async (searchVal = search, roleVal = roleFilter) => {
    try {
      const params = {};
      if (searchVal.trim()) params.search = searchVal.trim();
      if (roleVal) params.role = roleVal;

      const [usersRes, statsRes] = await Promise.all([
        axiosClient.get('/users', { params }),
        axiosClient.get('/users/stats').catch(() => null),
      ]);
      if (usersRes.success) {
        setUsers(usersRes.data);
      }
      if (statsRes?.success) {
        setStats(statsRes.data);
      }
    } catch (err) {
      console.error('Error fetching users:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const handleToggleStatus = async (userId) => {
    setTogglingId(userId);
    try {
      const res = await axiosClient.patch(`/users/${userId}/toggle-status`);
      if (res.success) {
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, isActive: res.data.isActive } : u))
        );
        toast.success(res.message || 'Đã cập nhật trạng thái tài khoản');
      }
    } catch (err) {
      toast.error(err.message || 'Thao tác khóa/mở khóa thất bại');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteUser = async (userId) => {
    const ok = await confirm({
      title: 'Xóa tài khoản người dùng',
      message: 'Bạn có chắc chắn muốn xóa vĩnh viễn tài khoản này khỏi hệ thống?',
      confirmText: 'Xóa tài khoản',
    });
    if (!ok) return;

    try {
      const res = await axiosClient.delete(`/users/${userId}`);
      if (res.success) {
        setUsers((prev) => prev.filter((u) => u._id !== userId));
        toast.success('Đã xóa người dùng khỏi hệ thống');
      }
    } catch (err) {
      toast.error(err.message || 'Xóa người dùng thất bại');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <LoadingSpinner text="Đang tải danh sách người dùng hệ thống..." />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Users className="w-8 h-8 text-indigo-600" />
            Quản lý Người dùng Hệ thống
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Phân quyền tài khoản, giám sát hoạt động và khóa/mở khóa người dùng
          </p>
        </div>
        <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 self-start sm:self-auto">
          Tổng số: {users.length} tài khoản
        </span>
      </motion.div>

      {/* Admin System Analytics Charts & KPIs */}
      {stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase">Tổng tài khoản</p>
                <h3 className="text-2xl font-extrabold text-slate-900">
                  <AnimatedCounter value={stats.users.total} />
                </h3>
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase">Khóa học mở</p>
                <h3 className="text-2xl font-extrabold text-slate-900">
                  <AnimatedCounter value={stats.courses.published} />
                </h3>
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase">Lượt ghi danh</p>
                <h3 className="text-2xl font-extrabold text-slate-900">
                  <AnimatedCounter value={stats.learning.enrollments} />
                </h3>
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <FileCheck className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase">Bài đã chấm</p>
                <h3 className="text-2xl font-extrabold text-slate-900">
                  <AnimatedCounter value={stats.learning.gradedSubmissions} />
                  <span className="text-xs text-slate-400 font-semibold">
                    /{stats.learning.submissions}
                  </span>
                </h3>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AnimatedDonutChart
              title="Phân bố Vai trò Người dùng"
              subtitle="Tỷ lệ Sinh viên, Giảng viên và Quản trị viên"
              centerLabel="Users"
              segments={[
                { label: 'Sinh viên (Student)', value: stats.users.students, color: '#10b981' },
                { label: 'Giảng viên (Teacher)', value: stats.users.teachers, color: '#f59e0b' },
                { label: 'Quản trị viên (Admin)', value: stats.users.admins, color: '#ef4444' },
              ]}
            />
            <AnimatedDonutChart
              title="Trạng thái Khóa học & Tài khoản"
              subtitle="Theo dõi hoạt động toàn nền tảng"
              centerLabel="Active"
              segments={[
                { label: 'Tài khoản hoạt động', value: stats.users.active, color: '#4f46e5' },
                { label: 'Tài khoản bị khóa', value: stats.users.locked, color: '#f43f5e' },
                { label: 'Khóa học công khai', value: stats.courses.published, color: '#06b6d4' },
                { label: 'Khóa học bản nháp', value: stats.courses.draft, color: '#94a3b8' },
              ]}
            />
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo họ tên hoặc email..."
            className="w-full pl-10 pr-20 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
          />
          <button
            type="submit"
            className="absolute right-1 top-1 bottom-1 px-3 bg-indigo-600 text-white rounded-lg text-xs font-bold"
          >
            Tìm
          </button>
        </form>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-bold text-slate-500">Lọc vai trò:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Tất cả vai trò</option>
            <option value="student">Sinh viên (Student)</option>
            <option value="teacher">Giảng viên (Teacher)</option>
            <option value="admin">Quản trị viên (Admin)</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                <th className="py-3.5 px-6">Người dùng</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4 text-center">Vai trò</th>
                <th className="py-3.5 px-4 text-center">Trạng thái</th>
                <th className="py-3.5 px-4">Ngày tạo</th>
                <th className="py-3.5 px-6 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <img
                        src={u.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${u.fullName}`}
                        alt={u.fullName}
                        className="w-9 h-9 rounded-full bg-slate-100 object-cover"
                      />
                      <span className="font-bold text-slate-900">{u.fullName}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-xs text-slate-600">{u.email}</td>
                  <td className="py-4 px-4 text-center">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                        u.role === 'admin'
                          ? 'bg-rose-100 text-rose-700'
                          : u.role === 'teacher'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        u.isActive
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {u.isActive ? 'Hoạt động' : 'Đã bị khóa'}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-xs text-slate-500">
                    {new Date(u.createdAt).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleToggleStatus(u._id)}
                        disabled={togglingId === u._id}
                        title={u.isActive ? 'Khóa tài khoản này' : 'Mở khóa tài khoản'}
                        className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors ${
                          u.isActive
                            ? 'text-amber-700 bg-amber-50 hover:bg-amber-100'
                            : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                        }`}
                      >
                        {u.isActive ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                        <span>{u.isActive ? 'Khóa' : 'Mở khóa'}</span>
                      </button>

                      <button
                        onClick={() => handleDeleteUser(u._id)}
                        title="Xóa vĩnh viễn"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageUsers;
