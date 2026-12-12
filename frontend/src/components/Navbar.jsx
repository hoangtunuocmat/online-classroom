import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap,
  BookOpen,
  LayoutDashboard,
  Users,
  FolderTree,
  LogOut,
  PlusCircle,
  Menu,
  X,
  Layers,
  Award,
} from 'lucide-react';

const NavLinkPill = ({ to, icon: Icon, label, active }) => (
  <Link
    to={to}
    className={`relative px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors flex items-center gap-1.5 ${
      active ? 'text-indigo-700' : 'text-slate-600 hover:text-slate-900'
    }`}
  >
    {active && (
      <motion.span
        layoutId="navbar-active-pill"
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        className="absolute inset-0 bg-indigo-50 border border-indigo-100 rounded-xl -z-10"
      />
    )}
    <Icon className="w-4 h-4" />
    <span>{label}</span>
  </Link>
);

const Navbar = () => {
  const { user, logout, isAuthenticated, isAdmin, isTeacher, isStudent } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_1px_12px_rgba(15,23,42,0.04)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <motion.div
              whileHover={{ rotate: [0, -8, 8, 0], scale: 1.06 }}
              transition={{ duration: 0.45 }}
              className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-primary-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/25"
            >
              <GraduationCap className="w-6 h-6" />
            </motion.div>
            <div>
              <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-indigo-700 via-primary-600 to-indigo-900 bg-clip-text text-transparent">
                Classroom<span className="text-indigo-600">Pro</span>
              </span>
              <span className="hidden sm:inline-block ml-1.5 text-[10px] px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold border border-indigo-100">
                MERN
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            <NavLinkPill to="/courses" icon={BookOpen} label="Khóa học" active={isActive('/courses')} />

            {/* Student Navigation */}
            {isStudent && (
              <>
                <NavLinkPill
                  to="/student/my-courses"
                  icon={LayoutDashboard}
                  label="Lớp học của tôi"
                  active={isActive('/student/my-courses')}
                />
                <NavLinkPill
                  to="/student/grades"
                  icon={Award}
                  label="Bảng điểm"
                  active={isActive('/student/grades')}
                />
              </>
            )}

            {/* Teacher Navigation */}
            {isTeacher && (
              <>
                <NavLinkPill
                  to="/teacher/dashboard"
                  icon={LayoutDashboard}
                  label="Bảng điều khiển"
                  active={isActive('/teacher/dashboard')}
                />
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/teacher/courses/create"
                    className="ml-1 px-3.5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-primary-600 hover:from-indigo-700 hover:to-primary-700 transition-all flex items-center gap-1.5 shadow-sm shadow-indigo-500/25"
                  >
                    <PlusCircle className="w-4 h-4" />
                    Tạo lớp học
                  </Link>
                </motion.div>
              </>
            )}

            {/* Admin Navigation */}
            {isAdmin && (
              <>
                <NavLinkPill
                  to="/admin/users"
                  icon={Users}
                  label="Người dùng"
                  active={isActive('/admin/users')}
                />
                <NavLinkPill
                  to="/admin/categories"
                  icon={FolderTree}
                  label="Danh mục"
                  active={isActive('/admin/categories')}
                />
                <NavLinkPill
                  to="/admin/courses"
                  icon={Layers}
                  label="Khóa học HT"
                  active={isActive('/admin/courses')}
                />
              </>
            )}
          </nav>

          {/* Right Action / Profile */}
          <div className="hidden md:flex items-center space-x-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/profile"
                  title="Hồ sơ cá nhân & Đổi mật khẩu"
                  className="flex items-center gap-2.5 pl-3 pr-2 py-1 rounded-xl border-l border-slate-200 hover:bg-slate-100/80 transition-colors"
                >
                  <div className="relative">
                    <img
                      src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.fullName}`}
                      alt={user.fullName}
                      className="w-9 h-9 rounded-full ring-2 ring-indigo-600/20 object-cover bg-slate-100"
                    />
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                  </div>
                  <div className="text-left hidden lg:block">
                    <p className="text-xs font-bold text-slate-800 leading-tight">{user.fullName}</p>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider ${
                        user.role === 'admin'
                          ? 'bg-rose-100 text-rose-700'
                          : user.role === 'teacher'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {user.role}
                    </span>
                  </div>
                </Link>

                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={handleLogout}
                  title="Đăng xuất"
                  className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </motion.button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
                >
                  Đăng nhập
                </Link>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/register"
                    className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm shadow-indigo-500/20 transition-all hover:shadow-indigo-500/35"
                  >
                    Đăng ký
                  </Link>
                </motion.div>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Animated Mobile menu dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="md:hidden overflow-hidden border-b border-slate-200 bg-white px-4 pt-2 pb-4 space-y-2"
          >
            <Link
              to="/courses"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-100"
            >
              Tất cả Khóa học
            </Link>
            {isStudent && (
              <>
                <Link
                  to="/student/my-courses"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-100"
                >
                  Lớp học của tôi
                </Link>
                <Link
                  to="/student/grades"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-100"
                >
                  Bảng điểm & Lịch nộp bài
                </Link>
              </>
            )}
            {isTeacher && (
              <>
                <Link
                  to="/teacher/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-100"
                >
                  Bảng điều khiển Giảng viên
                </Link>
                <Link
                  to="/teacher/courses/create"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-base font-medium text-indigo-600 hover:bg-indigo-50"
                >
                  + Tạo lớp học mới
                </Link>
              </>
            )}
            {isAdmin && (
              <>
                <Link
                  to="/admin/users"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-100"
                >
                  Quản lý Người dùng
                </Link>
                <Link
                  to="/admin/categories"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-100"
                >
                  Quản lý Danh mục
                </Link>
                <Link
                  to="/admin/courses"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-100"
                >
                  Quản lý Khóa học Toàn hệ thống
                </Link>
              </>
            )}

            <div className="pt-3 border-t border-slate-200">
              {isAuthenticated ? (
                <div className="flex items-center justify-between">
                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2"
                  >
                    <img
                      src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.fullName}`}
                      alt={user.fullName}
                      className="w-8 h-8 rounded-full"
                    />
                    <div>
                      <p className="text-sm font-bold text-slate-800">{user.fullName}</p>
                      <p className="text-xs text-indigo-600 font-semibold">Hồ sơ cá nhân →</p>
                    </div>
                  </Link>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleLogout();
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 rounded-xl"
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-center py-2 text-sm font-semibold text-indigo-600 border border-indigo-600 rounded-xl"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-center py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl"
                  >
                    Đăng ký tài khoản
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
