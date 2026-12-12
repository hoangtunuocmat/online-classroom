import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axiosClient from '../api/axiosClient';
import CourseCard from '../components/CourseCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { StaggerContainer, StaggerItem } from '../components/MotionPrimitives';
import { Search, BookOpen } from 'lucide-react';

const CoursesCatalog = () => {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axiosClient.get('/categories');
        if (res.success) {
          setCategories(res.data);
        }
      } catch (err) {
        console.error('Error fetching categories:', err.message);
      }
    };

    fetchCategories();
  }, []);

  const fetchCourses = async (catOverride = selectedCategory, searchOverride = search) => {
    setLoading(true);
    try {
      const params = {};
      if (catOverride) params.category = catOverride;
      if (searchOverride.trim()) params.search = searchOverride.trim();

      const res = await axiosClient.get('/courses', { params });
      if (res.success) {
        setCourses(res.data);
      }
    } catch (err) {
      console.error('Error fetching courses:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses(selectedCategory, search);
  }, [selectedCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCourses(selectedCategory, search);
  };

  const handleResetFilters = () => {
    setSelectedCategory('');
    setSearch('');
    fetchCourses('', '');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Animated Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="bg-gradient-to-r from-indigo-700 via-primary-600 to-indigo-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl shadow-indigo-900/15 relative overflow-hidden"
      >
        <div className="absolute -right-12 -top-12 w-60 h-60 rounded-full bg-white/10 blur-2xl animate-blob pointer-events-none" />
        <div className="absolute right-24 -bottom-16 w-48 h-48 rounded-full bg-cyan-400/20 blur-2xl animate-blob [animation-delay:2.5s] pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider backdrop-blur-md mb-3">
            Khám phá Tri thức
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Danh mục Khóa học Trực tuyến
          </h1>
          <p className="mt-3 text-indigo-100 text-sm sm:text-base leading-relaxed">
            Tìm kiếm và tham gia các khóa học chất lượng cao từ các giảng viên hàng đầu. Tự do học tập, thực hành bài tập và nâng cao kỹ năng.
          </p>
        </div>
      </motion.div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-96">
          <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm tên khóa học, mô tả..."
            className="w-full pl-10 pr-24 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-colors"
          >
            Tìm kiếm
          </button>
        </form>

        {/* Animated Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
          {[{ _id: '', name: 'Tất cả danh mục' }, ...categories].map((cat) => {
            const active = selectedCategory === cat._id;
            return (
              <button
                key={cat._id || 'all'}
                onClick={() => setSelectedCategory(cat._id)}
                className={`relative px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors z-10 ${
                  active ? 'text-white' : 'text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="catalog-category-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 bg-indigo-600 rounded-xl shadow-sm shadow-indigo-600/20 -z-10"
                  />
                )}
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Courses List */}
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
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-300 p-8"
        >
          <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">Không tìm thấy khóa học phù hợp</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-sm mx-auto">
            Thử tìm với từ khóa khác hoặc xóa bộ lọc danh mục hiện tại.
          </p>
          <button
            onClick={handleResetFilters}
            className="mt-4 px-4 py-2 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-xl hover:bg-indigo-100 transition-colors"
          >
            Đặt lại bộ lọc
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default CoursesCatalog;
