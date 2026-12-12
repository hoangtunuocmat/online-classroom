import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axiosClient from '../../api/axiosClient';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import { AnimatedCounter, ModalBackdrop } from '../../components/MotionPrimitives';
import { AnimatedBarChart } from '../../components/Charts';
import {
  BookOpen,
  Users,
  FileCheck,
  PlusCircle,
  Edit3,
  Trash2,
  Eye,
  X,
  Mail,
  Calendar,
} from 'lucide-react';

const TeacherDashboard = () => {
  const { toast, confirm } = useToast();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  // Enrolled students modal state
  const [studentsModalOpen, setStudentsModalOpen] = useState(false);
  const [selectedCourseTitle, setSelectedCourseTitle] = useState('');
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  const fetchTeacherCourses = async () => {
    try {
      const res = await axiosClient.get('/courses/teacher/my-courses');
      if (res.success) {
        setCourses(res.data);
      }
    } catch (err) {
      console.error('Error fetching teacher courses:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeacherCourses();
  }, []);

  const handleOpenStudentsModal = async (course) => {
    setSelectedCourseTitle(course.title);
    setStudentsModalOpen(true);
    setLoadingStudents(true);
    setEnrolledStudents([]);

    try {
      const res = await axiosClient.get(`/enrollments/course/${course._id}/students`);
      if (res.success) {
        setEnrolledStudents(res.data);
      }
    } catch (err) {
      console.error('Error fetching enrolled students:', err.message);
    } finally {
      setLoadingStudents(false);
    }
  };

  const handleDeleteCourse = async (courseId) => {
    const ok = await confirm({
      title: 'Xóa khóa học',
      message: 'Bạn có chắc chắn muốn xóa khóa học này cùng toàn bộ bài học, bài tập và bình luận liên quan?',
      confirmText: 'Xóa khóa học',
    });
    if (!ok) return;

    setDeletingId(courseId);
    try {
      const res = await axiosClient.delete(`/courses/${courseId}`);
      if (res.success) {
        setCourses((prev) => prev.filter((c) => c._id !== courseId));
        toast.success('Đã xóa khóa học thành công');
      }
    } catch (err) {
      toast.error(err.message || 'Xóa khóa học thất bại');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <LoadingSpinner text="Đang tải dữ liệu giảng viên..." />
      </div>
    );
  }

  const totalCourses = courses.length;
  const totalStudents = courses.reduce((acc, curr) => acc + (curr.studentCount || 0), 0);
  const totalAssignments = courses.reduce((acc, curr) => acc + (curr.assignmentCount || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Bảng điều khiển Giảng viên
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Quản lý các lớp học, tài liệu giảng dạy, sinh viên ghi danh, bài tập và chấm điểm
          </p>
        </div>

        <div className="flex items-center gap-3">
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link
              to="/teacher/assignments"
              className="px-4 py-2.5 rounded-xl text-sm font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 flex items-center gap-1.5 transition-all"
            >
              <FileCheck className="w-4 h-4" />
              Chấm bài tập
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link
              to="/teacher/courses/create"
              className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 flex items-center gap-1.5 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              Tạo khóa học mới
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* Animated Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          whileHover={{ y: -3 }}
          className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Khóa học đã tạo</p>
            <h3 className="text-2xl font-extrabold text-slate-900">
              <AnimatedCounter value={totalCourses} />
            </h3>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          whileHover={{ y: -3 }}
          className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tổng sinh viên ghi danh</p>
            <h3 className="text-2xl font-extrabold text-slate-900">
              <AnimatedCounter value={totalStudents} />
            </h3>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.19 }}
          whileHover={{ y: -3 }}
          className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Bài tập đã giao</p>
            <h3 className="text-2xl font-extrabold text-slate-900">
              <AnimatedCounter value={totalAssignments} />
            </h3>
          </div>
        </motion.div>
      </div>

      {/* Animated Charts (only when courses exist) */}
      {courses.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AnimatedBarChart
            title="Số lượng Sinh viên theo Khóa học"
            subtitle="Thống kê lượt ghi danh trực tiếp trên các lớp của bạn"
            data={courses.map((c) => ({
              label: c.title,
              value: c.studentCount || 0,
              unit: 'SV',
              color: 'bg-gradient-to-r from-indigo-600 to-cyan-500',
            }))}
          />
          <AnimatedBarChart
            title="Số lượng Bài giảng & Tài liệu"
            subtitle="Phân bổ khối lượng bài giảng trên từng khóa học"
            data={courses.map((c) => ({
              label: c.title,
              value: c.lessons?.length || 0,
              unit: 'bài',
              color: 'bg-gradient-to-r from-purple-600 to-pink-500',
            }))}
          />
        </div>
      )}

      {/* Courses List Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900">Danh sách Khóa học của bạn</h2>
          <span className="text-xs text-slate-500 font-semibold">{courses.length} khóa học</span>
        </div>

        {courses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                  <th className="py-3.5 px-6">Khóa học</th>
                  <th className="py-3.5 px-4">Danh mục</th>
                  <th className="py-3.5 px-4 text-center">Bài học</th>
                  <th className="py-3.5 px-4 text-center">Sinh viên</th>
                  <th className="py-3.5 px-4 text-center">Trạng thái</th>
                  <th className="py-3.5 px-6 text-right">Thao tác</th>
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
                          <p className="text-xs text-slate-500 truncate">{course.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                        {course.category?.name || 'Chung'}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center font-bold text-slate-700">
                      {course.lessons?.length || 0}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => handleOpenStudentsModal(course)}
                        title="Xem danh sách sinh viên đã ghi danh"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition-colors"
                      >
                        <Users className="w-3.5 h-3.5" />
                        {course.studentCount || 0} SV
                      </button>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          course.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {course.status === 'published' ? 'Công khai' : 'Bản nháp'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenStudentsModal(course)}
                          title="Danh sách sinh viên ghi danh"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                        >
                          <Users className="w-4 h-4" />
                        </button>
                        <Link
                          to={`/courses/${course._id}`}
                          title="Xem trang khóa học"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/teacher/courses/${course._id}/edit`}
                          title="Sửa nội dung & bài học"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDeleteCourse(course._id)}
                          disabled={deletingId === course._id}
                          title="Xóa khóa học"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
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
        ) : (
          <div className="p-8 text-center">
            <p className="text-slate-500 text-sm">Bạn chưa tạo khóa học nào.</p>
            <Link
              to="/teacher/courses/create"
              className="mt-3 inline-block px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700"
            >
              + Tạo khóa học đầu tiên
            </Link>
          </div>
        )}
      </div>

      {/* Modal: Danh sách Sinh viên đã ghi danh */}
      <ModalBackdrop
        isOpen={studentsModalOpen}
        onClose={() => setStudentsModalOpen(false)}
        maxWidthClass="max-w-2xl"
      >
        <div className="p-6 sm:p-8 space-y-5 max-h-[85vh] flex flex-col">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Danh sách Sinh viên đã ghi danh
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                {selectedCourseTitle}
              </h3>
            </div>
            <button
              onClick={() => setStudentsModalOpen(false)}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="overflow-y-auto flex-1 pr-1">
            {loadingStudents ? (
              <LoadingSpinner text="Đang tải danh sách sinh viên..." />
            ) : enrolledStudents.length > 0 ? (
              <div className="space-y-3">
                {enrolledStudents.map((item) => {
                  const pct =
                    item.totalLessons > 0
                      ? Math.round((item.completedLessonsCount / item.totalLessons) * 100)
                      : 0;
                  return (
                    <div
                      key={item._id}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            item.student?.avatar ||
                            `https://api.dicebear.com/7.x/initials/svg?seed=${item.student?.fullName || 'S'}`
                          }
                          alt={item.student?.fullName}
                          className="w-10 h-10 rounded-full object-cover bg-slate-200"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm text-slate-900">
                              {item.student?.fullName || 'Sinh viên'}
                            </h4>
                            {item.student?.isActive === false && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">
                                Đã khóa
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {item.student?.email}
                          </p>
                          <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <Calendar className="w-3 h-3" />
                            Ghi danh: {new Date(item.enrolledAt).toLocaleDateString('vi-VN')}
                          </p>
                        </div>
                      </div>

                      <div className="sm:w-44 space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-600">Tiến độ:</span>
                          <span className={pct === 100 ? 'text-emerald-600' : 'text-indigo-600'}>
                            {pct}% ({item.completedLessonsCount}/{item.totalLessons})
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              pct === 100 ? 'bg-emerald-500' : 'bg-indigo-600'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-10 text-center text-slate-500 text-sm">
                Chưa có sinh viên nào ghi danh vào khóa học này.
              </div>
            )}
          </div>
        </div>
      </ModalBackdrop>
    </div>
  );
};

export default TeacherDashboard;
