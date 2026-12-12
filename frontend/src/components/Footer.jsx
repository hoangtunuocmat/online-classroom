import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, BookOpen, ShieldCheck, Layers } from 'lucide-react';
import { motion } from 'framer-motion';

const STACK_TAGS = ['MongoDB Atlas', 'Express.js', 'React 18', 'Node.js', 'JWT Auth', 'Tailwind CSS', 'Framer Motion'];

const Footer = () => {
  return (
    <footer className="relative bg-white border-t border-slate-200/80 mt-20 overflow-hidden">
      {/* Subtle top gradient bar */}
      <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500" />

      <div className="max-w-7xl mx-auto px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <motion.div
                whileHover={{ rotate: 12, scale: 1.08 }}
                className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-sm"
              >
                <GraduationCap className="w-5 h-5" />
              </motion.div>
              <div>
                <span className="font-extrabold text-slate-900">Online Classroom Pro</span>
                <p className="text-[11px] text-indigo-600 font-semibold">Đồ án Tiểu luận MERN Stack</p>
              </div>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
              Nền tảng quản lý học tập trực tuyến kết nối Giảng viên và Sinh viên với tài liệu đa phương tiện, chấm điểm và chứng nhận hoàn thành.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
              Điều hướng nhanh
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs font-medium text-slate-600">
              <Link to="/" className="hover:text-indigo-600 transition-colors flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-400" /> Trang chủ
              </Link>
              <Link to="/courses" className="hover:text-indigo-600 transition-colors flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-400" /> Danh mục Khóa học
              </Link>
              <Link to="/login" className="hover:text-indigo-600 transition-colors flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" /> Đăng nhập Demo
              </Link>
              <Link to="/register" className="hover:text-indigo-600 transition-colors flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-indigo-400" /> Đăng ký tài khoản
              </Link>
            </div>
          </div>

          {/* Tech Stack Pills */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
              Công nghệ áp dụng
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {STACK_TAGS.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold border border-slate-200/70"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p className="flex items-center gap-1.5 text-slate-500">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Hệ thống hoạt động ổn định trên MERN Stack Architecture
          </p>
          <div>© {new Date().getFullYear()} Online Classroom Pro. All Rights Reserved.</div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
