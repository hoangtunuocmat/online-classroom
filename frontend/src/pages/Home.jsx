import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';
import CourseCard from '../components/CourseCard';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  RevealOnScroll,
  TiltSpotlightCard,
  StaggerContainer,
  StaggerItem,
  AnimatedCounter,
} from '../components/MotionPrimitives';
import {
  GraduationCap,
  BookOpen,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  CheckCircle,
  PlayCircle,
  FileText,
  Award,
} from 'lucide-react';

const Home = () => {
  const { user, isAuthenticated } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axiosClient.get('/courses');
        if (res.success) {
          setCourses(res.data.slice(0, 3));
        }
      } catch (err) {
        console.error('Error fetching courses:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  return (
    <div className="space-y-20 pb-12 overflow-x-hidden">
      {/* Creative Animated Hero Section */}
      <section className="relative overflow-hidden pt-14 pb-24 lg:pt-24 lg:pb-32 bg-gradient-to-b from-indigo-50/80 via-white to-slate-50 border-b border-slate-200">
        {/* Ambient animated gradient blobs + dot grid */}
        <div className="absolute inset-0 bg-dot-grid opacity-70 pointer-events-none" />
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-300/30 rounded-full blur-3xl animate-blob pointer-events-none" />
        <div className="absolute top-10 -right-24 w-80 h-80 bg-purple-300/30 rounded-full blur-3xl animate-blob [animation-delay:2.5s] pointer-events-none" />
        <div className="absolute -bottom-24 left-1/3 w-80 h-80 bg-cyan-200/30 rounded-full blur-3xl animate-blob [animation-delay:5s] pointer-events-none" />

        {/* Floating decorative badges on larger screens */}
        <motion.div
          animate={{ y: [-8, 8, -8], rotate: [-2, 2, -2] }}
          transition={{ repeat: Infinity, duration: 5.5, ease: 'easeInOut' }}
          className="hidden lg:flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white/90 backdrop-blur-md border border-indigo-100 shadow-lg shadow-indigo-500/10 absolute left-12 top-24 z-10"
        >
          <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <PlayCircle className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[11px] font-extrabold text-slate-800">Video & Tài liệu PDF</p>
            <p className="text-[10px] text-slate-500">Học mọi lúc mọi nơi</p>
          </div>
        </motion.div>

        <motion.div
          animate={{ y: [10, -10, 10], rotate: [2, -2, 2] }}
          transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
          className="hidden lg:flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white/90 backdrop-blur-md border border-emerald-100 shadow-lg shadow-emerald-500/10 absolute right-12 top-28 z-10"
        >
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[11px] font-extrabold text-slate-800">Chấm điểm Trực tuyến</p>
            <p className="text-[10px] text-slate-500">Theo dõi tiến độ %</p>
          </div>
        </motion.div>

        <motion.div
          animate={{ y: [-6, 10, -6] }}
          transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut', delay: 1 }}
          className="hidden xl:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/90 backdrop-blur-md border border-amber-100 shadow-md absolute right-24 bottom-16 z-10"
        >
          <FileText className="w-4 h-4 text-amber-600" />
          <span className="text-[11px] font-bold text-slate-700">JWT & RBAC Bảo mật</span>
        </motion.div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-sm text-indigo-700 text-xs font-bold border border-indigo-200/80 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-spin-slow" />
              Nền tảng Lớp học Trực tuyến Hiện đại MERN Stack
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight"
            >
              Học tập thông minh,{' '}
              <span className="text-gradient-animated">
                kết nối tri thức
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16 }}
              className="text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto"
            >
              Hệ thống quản lý lớp học toàn diện dành cho Giảng viên và Sinh viên: tạo bài giảng đa phương tiện (Video, PDF, Bài đọc), giao và nộp bài tập trực tuyến, chấm điểm và theo dõi tiến trình học tập minh bạch.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24 }}
              className="flex flex-wrap items-center justify-center gap-4 pt-4"
            >
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                <Link
                  to="/courses"
                  className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-primary-600 text-white font-bold text-base shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/45 transition-all flex items-center gap-2 group"
                >
                  Khám phá khóa học
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </motion.div>
              {!isAuthenticated ? (
                <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                  <Link
                    to="/register"
                    className="px-7 py-3.5 rounded-xl bg-white text-slate-700 font-bold text-base border border-slate-200 hover:bg-slate-50 hover:border-indigo-200 transition-all shadow-sm inline-block"
                  >
                    Đăng ký tài khoản
                  </Link>
                </motion.div>
              ) : (
                <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                  <Link
                    to={
                      user.role === 'admin'
                        ? '/admin/users'
                        : user.role === 'teacher'
                        ? '/teacher/dashboard'
                        : '/student/my-courses'
                    }
                    className="px-7 py-3.5 rounded-xl bg-indigo-50 text-indigo-700 font-bold text-base border border-indigo-200 hover:bg-indigo-100 transition-all inline-block"
                  >
                    Vào Không gian {user.role === 'admin' ? 'Admin' : user.role === 'teacher' ? 'Giảng viên' : 'Sinh viên'}
                  </Link>
                </motion.div>
              )}
            </motion.div>

            {/* Quick Animated Metrics Bar */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.34 }}
              className="pt-8 grid grid-cols-3 gap-4 max-w-lg mx-auto"
            >
              <div className="p-3 rounded-2xl bg-white/80 backdrop-blur-sm border border-slate-200/70 shadow-sm">
                <p className="text-xl sm:text-2xl font-extrabold text-indigo-600">
                  <AnimatedCounter value={3} />
                </p>
                <p className="text-[11px] font-semibold text-slate-500">Vai trò phân quyền</p>
              </div>
              <div className="p-3 rounded-2xl bg-white/80 backdrop-blur-sm border border-slate-200/70 shadow-sm">
                <p className="text-xl sm:text-2xl font-extrabold text-emerald-600">
                  <AnimatedCounter value={100} suffix="%" />
                </p>
                <p className="text-[11px] font-semibold text-slate-500">RESTful API & JWT</p>
              </div>
              <div className="p-3 rounded-2xl bg-white/80 backdrop-blur-sm border border-slate-200/70 shadow-sm">
                <p className="text-xl sm:text-2xl font-extrabold text-purple-600">
                  <AnimatedCounter value={6} />
                </p>
                <p className="text-[11px] font-semibold text-slate-500">Collections MongoDB</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Role Feature Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Phân quyền chuyên biệt cho từng vai trò
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            Đáp ứng đầy đủ 3 vai trò theo đúng quy chuẩn đề tài tiểu luận
          </p>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Student */}
          <RevealOnScroll delay={0.05}>
            <TiltSpotlightCard
              spotlightColor="rgba(16, 185, 129, 0.14)"
              className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-500/10 transition-all h-full"
            >
              <div className="relative z-20">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5 font-bold">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Dành cho Sinh viên</h3>
                <p className="text-slate-600 text-sm mb-4 leading-relaxed">
                  Duyệt danh sách lớp học mở và ghi danh chỉ với 1 click. Học bài, xem video, tải tài liệu PDF, nộp bài tập và tra cứu điểm số tức thì.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 font-medium">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500" /> Ghi danh khóa học (Enroll)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500" /> Học bài & Tải tài liệu PDF
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500" /> Nộp bài tập (File/Văn bản)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500" /> Xem điểm & Nhận xét giảng viên
                  </li>
                </ul>
              </div>
            </TiltSpotlightCard>
          </RevealOnScroll>

          {/* Teacher */}
          <RevealOnScroll delay={0.14}>
            <TiltSpotlightCard
              spotlightColor="rgba(99, 102, 241, 0.15)"
              className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/10 transition-all h-full"
            >
              <div className="relative z-20">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5 font-bold">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Dành cho Giảng viên</h3>
                <p className="text-slate-600 text-sm mb-4 leading-relaxed">
                  Toàn quyền quản lý CRUD khóa học, đăng tải tài liệu đa dạng (PDF, Video link, Bài đọc), giao bài tập, xem sinh viên ghi danh và chấm điểm.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 font-medium">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indigo-500" /> Tạo & Quản lý khóa học (CRUD)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indigo-500" /> Đăng tải tài liệu (PDF, Video, Bài đọc)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indigo-500" /> Giao bài tập & Quản lý sinh viên
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indigo-500" /> Chấm điểm & Nhận xét bài làm
                  </li>
                </ul>
              </div>
            </TiltSpotlightCard>
          </RevealOnScroll>

          {/* Admin */}
          <RevealOnScroll delay={0.23}>
            <TiltSpotlightCard
              spotlightColor="rgba(168, 85, 247, 0.15)"
              className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:border-purple-300 hover:shadow-xl hover:shadow-purple-500/10 transition-all h-full"
            >
              <div className="relative z-20">
                <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-5 font-bold">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Dành cho Quản trị viên</h3>
                <p className="text-slate-600 text-sm mb-4 leading-relaxed">
                  Quản lý toàn bộ người dùng trong hệ thống (Khóa / Mở khóa tài khoản bảo mật), quản lý danh mục và khóa học trên toàn trường.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 font-medium">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-500" /> Quản lý danh sách người dùng
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-500" /> Khóa / Mở khóa tài khoản
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-500" /> Quản lý danh mục khóa học
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-500" /> Giám sát khóa học toàn hệ thống
                  </li>
                </ul>
              </div>
            </TiltSpotlightCard>
          </RevealOnScroll>
        </div>
      </section>

      {/* Featured Courses Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <RevealOnScroll className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Khóa học Nổi bật</h2>
            <p className="text-slate-600 text-sm mt-1">Các khóa học chất lượng cao đang mở ghi danh</p>
          </div>
          <Link
            to="/courses"
            className="text-indigo-600 font-semibold text-sm hover:text-indigo-700 flex items-center gap-1 group"
          >
            Xem tất cả
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </RevealOnScroll>

        {loading ? (
          <LoadingSpinner text="Đang tải danh sách khóa học..." />
        ) : courses.length > 0 ? (
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <StaggerItem key={course._id}>
                <CourseCard course={course} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
            <p className="text-slate-500">Chưa có khóa học nào. Hãy khởi chạy Seeder để nạp dữ liệu mẫu!</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
