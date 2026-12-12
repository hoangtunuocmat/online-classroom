import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axiosClient from '../../api/axiosClient';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import { Layers, Search, Eye, EyeOff, Trash2, ExternalLink } from 'lucide-react';

const ManageCourses = () => {
  const { toast, confirm } = useToast();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchCourses = async () => {
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;

      const res = await axiosClient.get('/courses/admin/all', { params });
      if (res.success) {
        setCourses(res.data);
      }
    } catch (err) {
      console.error('Error fetching admin courses:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCourses();
  };

  const handleToggleStatus = async (course) => {
    const newStatus = course.status === 'published' ? 'draft' : 'published';
    try {
      const res = await axiosClient.put(`/courses/${course._id}`, { status: newStatus });
      if (res.success) {
        setCourses((prev) =>
          prev.map((c) => (c._id === course._id ? { ...c, status: newStatus } : c))
        );
        toast.success(
          newStatus === 'published' ? 'Đã công khai khóa học' : 'Đã tạm ẩn khóa học'
        );
      }
    } catch (err) {
      toast.error(err.message || 'Cập nhật trạng thái thất bại');
    }
  };

  const handleDelete = async (courseId) => {
    const ok = await confirm({
      title: 'Xóa khóa học trên hệ thống',
      message: 'Bạn có chắc muốn xóa khóa học này cùng toàn bộ dữ liệu liên quan?',
      confirmText: 'Xóa vĩnh viễn',
    });
    if (!ok) return;
    try {
      const res = await axiosClient.delete(`/courses/${courseId}`);
      if (res.success) {
        setCourses((prev) => prev.filter((c) => c._id !== courseId));
        toast.success('Đã xóa khóa học thành công');
      }
    } catch (err) {
      toast.error(err.message || 'Xóa khóa học thất bại');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <LoadingSpinner text="Đang tải danh sách khóa học hệ thống..." />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Layers className="w-8 h-8 text-indigo-600" />
            Quản lý Khóa học Toàn hệ thống
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Giám sát, ẩn/hiển thị hoặc xóa các khóa học trên toàn nền tảng
          </p>
        </div>
        <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 self-start sm:self-auto">
          Tổng số: {courses.length} khóa học
        </span>
      </motion.div>

      {/* Filter & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm khóa học theo tiêu đề..."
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
          <span className="text-xs font-bold text-slate-500">Trạng thái:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Tất cả</option>
            <option value="published">Công khai</option>
            <option value="draft">Bản nháp / Ẩn</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                <th className="py-3.5 px-6">Khóa học</th>
                <th className="py-3.5 px-4">Giảng viên</th>
                <th className="py-3.5 px-4">Danh mục</th>
                <th className="py-3.5 px-4 text-center">Sinh viên</th>
                <th className="py-3.5 px-4 text-center">Trạng thái</th>
                <th className="py-3.5 px-6 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {courses.map((course) => (
                <tr key={course._id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <img
                        src={course.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80'}
                        alt={course.title}
                        className="w-12 h-10 rounded-lg object-cover bg-slate-100 flex-shrink-0"
                      />
                      <div className="max-w-xs">
                        <h4 className="font-bold text-slate-900 truncate">{course.title}</h4>
                        <p className="text-xs text-slate-500">{course.lessons?.length || 0} bài giảng</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-xs font-semibold text-slate-700">
                    {course.teacher?.fullName || 'N/A'}
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                      {course.category?.name || 'Chung'}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center font-bold text-indigo-600">
                    {course.studentCount || 0}
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        course.status === 'published'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {course.status === 'published' ? 'Công khai' : 'Tạm ẩn'}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        to={`/courses/${course._id}`}
                        title="Xem khóa học"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleToggleStatus(course)}
                        title={course.status === 'published' ? 'Ẩn khóa học' : 'Công khai khóa học'}
                        className={`p-1.5 rounded-lg transition-colors ${
                          course.status === 'published'
                            ? 'text-amber-600 hover:bg-amber-50'
                            : 'text-emerald-600 hover:bg-emerald-50'
                        }`}
                      >
                        {course.status === 'published' ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => handleDelete(course._id)}
                        title="Xóa khóa học"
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

export default ManageCourses;
