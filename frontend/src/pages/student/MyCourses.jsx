import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axiosClient from '../../api/axiosClient';
import LoadingSpinner from '../../components/LoadingSpinner';
import CertificateModal from '../../components/CertificateModal';
import { useAuth } from '../../context/AuthContext';
import {
  StaggerContainer,
  StaggerItem,
  TiltSpotlightCard,
} from '../../components/MotionPrimitives';
import {
  GraduationCap,
  BookOpen,
  PlayCircle,
  ArrowRight,
  Award,
} from 'lucide-react';

const MyCourses = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [certCourse, setCertCourse] = useState(null);

  useEffect(() => {
    const fetchMyEnrollments = async () => {
      try {
        const res = await axiosClient.get('/enrollments/my-courses');
        if (res.success) {
          setEnrollments(res.data);
        }
      } catch (err) {
        console.error('Error fetching enrollments:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMyEnrollments();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <LoadingSpinner text="Đang tải danh sách lớp học của bạn..." />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <GraduationCap className="w-8 h-8 text-indigo-600" />
            Lớp học của tôi
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Theo dõi tiến trình và tiếp tục các khóa học bạn đã đăng ký
          </p>
        </div>

        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Link
            to="/courses"
            className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm flex items-center gap-1.5 self-start sm:self-auto"
          >
            <BookOpen className="w-4 h-4" />
            Đăng ký khóa học mới
          </Link>
        </motion.div>
      </motion.div>

      {enrollments.length > 0 ? (
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrollments.map(({ _id, course, progress, completedLessons }) => {
            if (!course) return null;
            return (
              <StaggerItem key={_id}>
                <TiltSpotlightCard className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 hover:border-indigo-300 transition-all flex flex-col h-full group">
                  <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={course.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80'}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 z-20">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/95 text-indigo-700 shadow-sm">
                        {course.category?.name || 'Chung'}
                      </span>
                    </div>
                    {progress === 100 && (
                      <div className="absolute top-3 right-3 z-20">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500 text-white shadow-sm flex items-center gap-1">
                          <Award className="w-3.5 h-3.5" />
                          Hoàn thành
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between relative z-20">
                    <div>
                      <h3 className="font-bold text-base text-slate-900 line-clamp-2 mb-2 group-hover:text-indigo-600 transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-xs text-slate-500 mb-4 flex items-center gap-1.5">
                        Giảng viên: <span className="font-semibold text-slate-700">{course.teacher?.fullName}</span>
                      </p>

                      {/* Animated Shimmer Progress Bar */}
                      <div className="space-y-1.5 mb-5">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-600">Tiến độ hoàn thành:</span>
                          <span className={progress === 100 ? 'text-emerald-600' : 'text-indigo-600'}>
                            {progress}% ({completedLessons?.length || 0}/{course.lessons?.length || 0} bài)
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                            className={`h-full rounded-full progress-shimmer ${
                              progress === 100
                                ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                                : 'bg-gradient-to-r from-indigo-600 to-purple-500'
                            }`}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Link
                        to={`/courses/${course._id}/learn`}
                        className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 flex items-center justify-center gap-2 shadow-sm hover:shadow-md hover:shadow-indigo-500/20 transition-all"
                      >
                        <PlayCircle className="w-4 h-4" />
                        <span>{progress === 100 ? 'Ôn tập lại' : 'Tiếp tục học bài'}</span>
                      </Link>

                      {progress === 100 && (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setCertCourse(course)}
                          className="w-full py-2 px-4 rounded-xl text-xs font-extrabold text-amber-800 bg-gradient-to-r from-amber-50 to-yellow-50 hover:from-amber-100 hover:to-yellow-100 border border-amber-300 flex items-center justify-center gap-1.5 shadow-sm transition-all"
                        >
                          <Award className="w-4 h-4 text-amber-600" />
                          Xem Chứng nhận Hoàn thành
                        </motion.button>
                      )}
                    </div>
                  </div>
                </TiltSpotlightCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-300 p-8"
        >
          <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">Bạn chưa đăng ký lớp học nào</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-sm mx-auto">
            Hãy khám phá danh mục khóa học để tìm lớp học yêu thích và bắt đầu hành trình học tập.
          </p>
          <Link
            to="/courses"
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20"
          >
            Khám phá khóa học ngay
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      )}

      {/* Certificate Modal */}
      <CertificateModal
        isOpen={Boolean(certCourse)}
        onClose={() => setCertCourse(null)}
        studentName={user?.fullName}
        courseTitle={certCourse?.title}
        teacherName={certCourse?.teacher?.fullName}
        courseId={certCourse?._id}
      />
    </div>
  );
};

export default MyCourses;
