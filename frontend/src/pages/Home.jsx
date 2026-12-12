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
  CircularProgressRing,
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
  MessageSquare,
  Compass,
  Upload,
} from 'lucide-react';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Đăng ký & Chọn vai trò',
    desc: 'Tạo tài khoản Sinh viên hoặc Giảng viên bảo mật với JWT trong vài giây.',
    icon: ShieldCheck,
    color: 'from-indigo-600 to-blue-500',
  },
  {
    step: '02',
    title: 'Khám phá & Ghi danh',
    desc: 'Tìm kiếm khóa học theo chuyên ngành yêu thích và ghi danh chỉ với 1 click.',
    icon: Compass,
    color: 'from-purple-600 to-indigo-500',
  },
  {
    step: '03',
    title: 'Học Video, PDF & Q&A',
    desc: 'Xem video bài giảng, tải tài liệu PDF, đánh dấu tiến độ và hỏi đáp cùng giảng viên.',
    icon: PlayCircle,
    color: 'from-emerald-600 to-teal-500',
  },
  {
    step: '04',
    title: 'Nộp bài & Nhận Chứng chỉ',
    desc: 'Nộp bài tập, xem điểm chấm chi tiết và nhận Chứng nhận Hoàn thành 100%.',
    icon: Award,
    color: 'from-amber-500 to-orange-500',
  },
];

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
    <div className="space-y-24 pb-12 overflow-x-hidden">
      {/* Split 2-Column Hero Showcase */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-indigo-50/90 via-white to-slate-50 border-b border-slate-200">
        {/* Ambient animated gradient blobs + dot grid */}
        <div className="absolute inset-0 bg-dot-grid opacity-75 pointer-events-none" />
        <div className="absolute -top-28 -left-24 w-96 h-96 bg-indigo-300/35 rounded-full blur-3xl animate-blob pointer-events-none" />
        <div className="absolute top-12 -right-24 w-96 h-96 bg-purple-300/30 rounded-full blur-3xl animate-blob [animation-delay:2.5s] pointer-events-none" />
        <div className="absolute -bottom-28 left-1/3 w-80 h-80 bg-cyan-200/30 rounded-full blur-3xl animate-blob [animation-delay:5s] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Copy + CTAs */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              <motion.div
                initial={{ opacity: 0, y: -12, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 backdrop-blur-sm text-indigo-700 text-xs font-bold border border-indigo-200/80 shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-spin-slow" />
                Nền tảng Lớp học Trực tuyến Hiện đại MERN Stack
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.08 }}
                className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-slate-900 tracking-tight leading-[1.12]"
              >
                Học tập thông minh,{' '}
                <span className="text-gradient-animated">
                  kết nối tri thức
                </span>{' '}
                mọi lúc mọi nơi
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.16 }}
                className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0"
              >
                Hệ thống quản lý lớp học toàn diện dành cho Giảng viên và Sinh viên: bài giảng đa phương tiện (Video, PDF, Bài đọc), hỏi đáp trực tiếp, giao và chấm bài tập minh bạch kèm Chứng nhận Hoàn thành.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.24 }}
                className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2"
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
                      Đăng ký miễn phí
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

              {/* Animated Metrics Row */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.34 }}
                className="pt-4 grid grid-cols-3 gap-3.5 max-w-lg mx-auto lg:mx-0"
              >
                <div className="p-3.5 rounded-2xl bg-white/85 backdrop-blur-sm border border-slate-200/80 shadow-sm">
                  <p className="text-xl sm:text-2xl font-extrabold text-indigo-600">
                    <AnimatedCounter value={3} />
                  </p>
                  <p className="text-[11px] font-semibold text-slate-500">Vai trò RBAC</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/85 backdrop-blur-sm border border-slate-200/80 shadow-sm">
                  <p className="text-xl sm:text-2xl font-extrabold text-emerald-600">
                    <AnimatedCounter value={100} suffix="%" />
                  </p>
                  <p className="text-[11px] font-semibold text-slate-500">RESTful & JWT</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/85 backdrop-blur-sm border border-slate-200/80 shadow-sm">
                  <p className="text-xl sm:text-2xl font-extrabold text-purple-600">
                    <AnimatedCounter value={7} />
                  </p>
                  <p className="text-[11px] font-semibold text-slate-500">Collections DB</p>
                </div>
              </motion.div>
            </div>

            {/* Right Column: Live Interactive Classroom Preview Mockup */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="lg:col-span-5 relative hidden sm:block"
            >
              {/* Floating Notification Badge 1 */}
              <motion.div
                animate={{ y: [-7, 7, -7] }}
                transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut' }}
                className="absolute -top-5 -left-6 z-20 px-4 py-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-emerald-200 shadow-xl shadow-emerald-500/15 flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[11px] font-extrabold text-slate-900">Đã chấm điểm: 95/100</p>
                  <p className="text-[10px] text-emerald-600 font-semibold">Bài tập MERN Auth JWT</p>
                </div>
              </motion.div>

              {/* Floating Notification Badge 2 */}
              <motion.div
                animate={{ y: [7, -7, 7] }}
                transition={{ repeat: Infinity, duration: 5.2, ease: 'easeInOut' }}
                className="absolute -bottom-5 -right-4 z-20 px-4 py-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-indigo-200 shadow-xl shadow-indigo-500/15 flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[11px] font-extrabold text-slate-900">Hỏi đáp Trực tiếp</p>
                  <p className="text-[10px] text-slate-500">Giảng viên vừa trả lời bạn</p>
                </div>
              </motion.div>

              {/* Main Preview Window */}
              <TiltSpotlightCard className="bg-white/95 backdrop-blur-xl rounded-3xl border border-slate-200/90 shadow-2xl shadow-indigo-900/10 p-6 space-y-5">
                <div className="relative z-20 space-y-5">
                  {/* Window Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-rose-400" />
                      <span className="w-3 h-3 rounded-full bg-amber-400" />
                      <span className="w-3 h-3 rounded-full bg-emerald-400" />
                    </div>
                    <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                      Phòng học Trực tuyến
                    </span>
                  </div>

                  {/* Course Progress Header */}
                  <div className="flex items-center justify-between gap-4 bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-2xl border border-indigo-100">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                        Đang học
                      </p>
                      <h4 className="text-sm font-extrabold text-slate-900 mt-0.5">
                        Lập trình Web MERN Stack
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">TS. Nguyễn Văn Toàn</p>
                    </div>
                    <CircularProgressRing progress={85} size={60} strokeWidth={5} />
                  </div>

                  {/* Mini Lesson Playlist */}
                  <div className="space-y-2.5">
                    {[
                      { icon: PlayCircle, title: 'Bài 1: Kiến trúc MERN Stack', tag: 'Video', done: true, color: 'bg-rose-50 text-rose-600' },
                      { icon: FileText, title: 'Bài 2: Slide Bảo mật JWT & RBAC', tag: 'PDF', done: true, color: 'bg-amber-50 text-amber-700' },
                      { icon: Upload, title: 'Bài tập 1: RESTful API Auth', tag: 'Bài tập', done: false, color: 'bg-indigo-50 text-indigo-600' },
                    ].map((row, i) => {
                      const Icon = row.icon;
                      return (
                        <div
                          key={i}
                          className="p-3 rounded-xl bg-slate-50/90 border border-slate-200/70 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${row.color}`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800">{row.title}</p>
                              <p className="text-[10px] text-slate-400 font-semibold">{row.tag}</p>
                            </div>
                          </div>
                          {row.done ? (
                            <CheckCircle className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                              Đang mở
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </TiltSpotlightCard>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Workflow 4-Step Animated Timeline */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider mb-2">
            Quy trình Học tập Thông minh
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Bắt đầu chỉ với 4 bước đơn giản
          </h2>
        </RevealOnScroll>

        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Connecting dashed line on desktop */}
          <div className="hidden lg:block absolute top-12 left-[12%] right-[12%] h-0.5 border-t-2 border-dashed border-indigo-200 pointer-events-none" />

          {WORKFLOW_STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <RevealOnScroll key={item.step} delay={idx * 0.08}>
                <motion.div
                  whileHover={{ y: -5 }}
                  className="relative bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 hover:border-indigo-300 transition-all text-center h-full"
                >
                  <div
                    className={`w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br ${item.color} text-white flex items-center justify-center shadow-lg mb-4 relative z-10`}
                  >
                    <Icon className="w-6 h-6" />
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white text-slate-900 text-[10px] font-extrabold border border-slate-200 flex items-center justify-center shadow-sm">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </motion.div>
              </RevealOnScroll>
            );
          })}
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
                  Ghi danh 1-click, học video/PDF, hỏi đáp bài học, nộp bài tập, xem bảng điểm tổng hợp và nhận Chứng nhận Hoàn thành 100%.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 font-medium">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500" /> Ghi danh & Học Video / PDF
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500" /> Thảo luận Hỏi đáp (Q&A)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500" /> Nộp bài & Bảng điểm tổng hợp
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500" /> Chứng nhận Hoàn thành khóa học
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
                  Toàn quyền CRUD khóa học & bài giảng (PDF, Video, Bài đọc), giao bài tập, theo dõi biểu đồ sinh viên ghi danh và chấm điểm.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 font-medium">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indigo-500" /> CRUD Khóa học & Bài giảng
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indigo-500" /> Biểu đồ & Danh sách Sinh viên
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indigo-500" /> Giao, Sửa & Xóa Bài tập
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indigo-500" /> Chấm điểm & Trả lời Hỏi đáp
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
                  Giám sát hệ thống qua biểu đồ phân tích trực quan, quản lý tài khoản (Khóa/Mở), danh mục và toàn bộ khóa học trên nền tảng.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 font-medium">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-500" /> Biểu đồ Thống kê Toàn hệ thống
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-500" /> Khóa / Mở khóa tài khoản
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-500" /> Quản lý Danh mục chuyên ngành
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-500" /> Kiểm duyệt khóa học toàn trường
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

      {/* Decorative CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-primary-600 to-purple-700 p-8 sm:p-12 text-white shadow-2xl shadow-indigo-900/20 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="absolute -right-12 -top-12 w-60 h-60 rounded-full bg-white/10 blur-2xl animate-blob pointer-events-none" />
            <div className="relative z-10 space-y-2 text-center md:text-left">
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Sẵn sàng trải nghiệm Lớp học Trực tuyến?
              </h2>
              <p className="text-sm text-indigo-100 max-w-xl">
                Đăng nhập nhanh bằng tài khoản Demo 1-Click để khám phá ngay toàn bộ tính năng cho Admin, Giảng viên và Sinh viên.
              </p>
            </div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }} className="relative z-10">
              <Link
                to={isAuthenticated ? '/courses' : '/login'}
                className="px-7 py-3.5 rounded-xl bg-white text-indigo-700 font-extrabold text-sm shadow-lg hover:bg-indigo-50 transition-colors inline-flex items-center gap-2"
              >
                {isAuthenticated ? 'Vào Danh mục Khóa học' : 'Trải nghiệm Demo ngay'}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </RevealOnScroll>
      </section>
    </div>
  );
};

export default Home;
