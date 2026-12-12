import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { StaggerContainer, StaggerItem, CelebrationBurst } from '../components/MotionPrimitives';
import {
  CheckCircle2,
  PlayCircle,
  FileText,
  BookMarked,
  ArrowRight,
  Calendar,
  AlertCircle,
  Layers,
} from 'lucide-react';

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isStudent, isTeacher } = useAuth();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await axiosClient.get(`/courses/${id}`);
        if (res.success) {
          setCourse(res.data);
        }
      } catch (err) {
        console.error('Error fetching course:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [id]);

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      return navigate('/login');
    }

    if (!isStudent) {
      return setMessage({
        text: 'Chỉ tài khoản Sinh viên mới có thể ghi danh vào khóa học này',
        type: 'error',
      });
    }

    setEnrolling(true);
    setMessage({ text: '', type: '' });

    try {
      const res = await axiosClient.post('/enrollments', { courseId: id });
      if (res.success) {
        setCelebrateKey(Date.now());
        setMessage({
          text: 'Ghi danh thành công! Đang chuyển đến phòng học...',
          type: 'success',
        });
        setTimeout(() => {
          navigate(`/courses/${id}/learn`);
        }, 1100);
      }
    } catch (err) {
      setMessage({ text: err.message || 'Ghi danh thất bại', type: 'error' });
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <LoadingSpinner text="Đang tải thông tin khóa học..." />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-2xl border border-slate-200 text-center">
        <h2 className="text-xl font-bold text-slate-800 mb-2">Không tìm thấy khóa học</h2>
        <Link to="/courses" className="text-sm font-semibold text-indigo-600 hover:underline">
          Quay lại danh mục
        </Link>
      </div>
    );
  }

  const isOwnerTeacher = isTeacher && course.teacher?._id === user?._id;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <CelebrationBurst triggerKey={celebrateKey} />

      <AnimatePresence>
        {message.text && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-xl border text-sm flex items-center gap-3 ${
              message.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            )}
            <span>{message.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Course Header Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-2 space-y-5"
        >
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
              {course.category?.name || 'Khóa học'}
            </span>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Cập nhật gần đây
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-snug">
            {course.title}
          </h1>

          <p className="text-slate-600 text-base leading-relaxed">
            {course.description}
          </p>

          {/* Teacher Profile Box */}
          <motion.div
            whileHover={{ y: -2 }}
            className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-4"
          >
            <img
              src={course.teacher?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${course.teacher?.fullName}`}
              alt={course.teacher?.fullName}
              className="w-12 h-12 rounded-full object-cover bg-slate-100 ring-2 ring-indigo-500/20"
            />
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Giảng viên phụ trách</p>
              <h4 className="text-base font-bold text-slate-900">{course.teacher?.fullName}</h4>
              <p className="text-xs text-slate-500">{course.teacher?.bio || 'Giảng viên chuyên ngành'}</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Action Card Sidebar */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="lg:col-span-1"
        >
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-lg shadow-slate-200/50 p-6 sticky top-24 space-y-6">
            <div className="rounded-2xl overflow-hidden aspect-video bg-slate-100 group">
              <img
                src={course.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80'}
                alt={course.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>

            <div className="space-y-3">
              {course.isEnrolled ? (
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    to={`/courses/${course._id}/learn`}
                    className="w-full py-3.5 px-4 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all"
                  >
                    <PlayCircle className="w-5 h-5" />
                    Vào học ngay (Đã ghi danh)
                  </Link>
                </motion.div>
              ) : isOwnerTeacher ? (
                <div className="space-y-2.5">
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Link
                      to={`/teacher/courses/${course._id}/edit`}
                      className="w-full py-3.5 px-4 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all"
                    >
                      Quản lý nội dung bài học
                    </Link>
                  </motion.div>
                  <Link
                    to={`/courses/${course._id}/learn`}
                    className="w-full py-2.5 px-4 rounded-xl font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 flex items-center justify-center gap-2 text-sm transition-all"
                  >
                    <PlayCircle className="w-4 h-4" />
                    Vào phòng học & Trả lời Hỏi đáp
                  </Link>
                </div>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="w-full py-3.5 px-4 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-primary-600 hover:from-indigo-700 hover:to-primary-700 shadow-md shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  {enrolling ? 'Đang ghi danh...' : 'Ghi danh khóa học (Miễn phí)'}
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              )}

              <p className="text-center text-xs text-slate-500">
                Truy cập toàn bộ tài liệu PDF, video bài giảng & nộp bài tập
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2 text-xs font-semibold text-slate-600">
              <div className="flex items-center justify-between">
                <span>Số lượng bài giảng:</span>
                <span className="text-slate-900 font-bold">{course.lessons?.length || 0} bài</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Hình thức học:</span>
                <span className="text-slate-900 font-bold">Trực tuyến 100%</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Hỗ trợ bài tập:</span>
                <span className="text-slate-900 font-bold">Chấm điểm & Nhận xét</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Lessons Outline / Syllabus */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Đề cương & Danh sách Bài giảng</h2>
            <p className="text-xs text-slate-500">Giáo trình bài học do giảng viên biên soạn</p>
          </div>
        </div>

        {course.lessons && course.lessons.length > 0 ? (
          <StaggerContainer className="divide-y divide-slate-100 border border-slate-200/80 rounded-2xl overflow-hidden">
            {course.lessons.map((lesson, idx) => (
              <StaggerItem
                key={lesson._id || idx}
                className="p-4 sm:p-5 flex items-center justify-between hover:bg-slate-50/80 transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                      lesson.type === 'video'
                        ? 'bg-rose-50 text-rose-600'
                        : lesson.type === 'pdf'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-indigo-50 text-indigo-600'
                    }`}
                  >
                    {lesson.type === 'video' ? (
                      <PlayCircle className="w-5 h-5" />
                    ) : lesson.type === 'pdf' ? (
                      <FileText className="w-5 h-5" />
                    ) : (
                      <BookMarked className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">{lesson.title}</h4>
                    <p className="text-xs text-slate-500 capitalize">
                      Định dạng: {lesson.type === 'video' ? 'Video hướng dẫn' : lesson.type === 'pdf' ? 'Tài liệu PDF' : 'Bài đọc văn bản'}
                    </p>
                  </div>
                </div>

                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-600">
                  Bài {idx + 1}
                </span>
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <p className="text-sm text-slate-500 italic">Khóa học này chưa cập nhật bài giảng.</p>
        )}
      </div>
    </div>
  );
};

export default CourseDetail;
