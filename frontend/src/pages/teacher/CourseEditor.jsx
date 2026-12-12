import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axiosClient from '../../api/axiosClient';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import {
  Save,
  PlusCircle,
  Trash2,
  Edit3,
  ChevronLeft,
  PlayCircle,
  FileText,
  BookMarked,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';

const CourseEditor = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { toast, confirm } = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Course Form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [status, setStatus] = useState('published');
  const [lessons, setLessons] = useState([]);

  // Add / Edit Lesson Form
  const [editingLessonId, setEditingLessonId] = useState(null);
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonType, setLessonType] = useState('video');
  const [lessonContent, setLessonContent] = useState('');
  const [lessonFile, setLessonFile] = useState(null);
  const [addingLesson, setAddingLesson] = useState(false);

  useEffect(() => {
    const fetchInit = async () => {
      try {
        const catRes = await axiosClient.get('/categories');
        if (catRes.success) {
          setCategories(catRes.data);
          if (!category && catRes.data.length > 0) {
            setCategory(catRes.data[0]._id);
          }
        }

        if (isEditMode) {
          const courseRes = await axiosClient.get(`/courses/${id}`);
          if (courseRes.success) {
            const c = courseRes.data;
            setTitle(c.title);
            setDescription(c.description);
            setCategory(c.category?._id || c.category);
            setThumbnail(c.thumbnail || '');
            setStatus(c.status || 'published');
            setLessons(c.lessons || []);
          }
        }
      } catch (err) {
        console.error('Error fetching course:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInit();
  }, [id, isEditMode]);

  const handleSubmitCourse = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ text: '', type: '' });

    try {
      const payload = {
        title,
        description,
        category,
        thumbnail,
        status,
      };

      if (isEditMode) {
        const res = await axiosClient.put(`/courses/${id}`, payload);
        if (res.success) {
          setMessage({ text: 'Cập nhật khóa học thành công!', type: 'success' });
        }
      } else {
        const res = await axiosClient.post('/courses', payload);
        if (res.success) {
          setMessage({ text: 'Tạo khóa học thành công! Đang chuyển trang...', type: 'success' });
          setTimeout(() => {
            navigate(`/teacher/courses/${res.data._id}/edit`);
          }, 1100);
        }
      }
    } catch (err) {
      setMessage({ text: err.message || 'Lỗi lưu khóa học', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const resetLessonForm = () => {
    setEditingLessonId(null);
    setLessonTitle('');
    setLessonType('video');
    setLessonContent('');
    setLessonFile(null);
  };

  const startEditLesson = (lesson) => {
    setEditingLessonId(lesson._id);
    setLessonTitle(lesson.title || '');
    setLessonType(lesson.type || 'reading');
    setLessonContent(lesson.content || '');
    setLessonFile(null);
    setMessage({ text: '', type: '' });
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    if (!lessonTitle.trim()) return;

    if (lessonType === 'video' && !lessonContent.trim()) {
      return setMessage({ text: 'Vui lòng nhập đường dẫn video bài giảng', type: 'error' });
    }
    if (lessonType === 'reading' && !lessonContent.trim()) {
      return setMessage({ text: 'Vui lòng nhập nội dung bài đọc', type: 'error' });
    }
    if (!editingLessonId && lessonType === 'pdf' && !lessonFile) {
      return setMessage({ text: 'Vui lòng chọn tệp PDF/Word để tải lên', type: 'error' });
    }

    setAddingLesson(true);
    setMessage({ text: '', type: '' });

    try {
      const formData = new FormData();
      formData.append('title', lessonTitle.trim());
      formData.append('type', lessonType);
      formData.append('content', lessonContent);
      if (lessonFile) {
        formData.append('file', lessonFile);
      }

      if (editingLessonId) {
        const res = await axiosClient.put(`/courses/${id}/lessons/${editingLessonId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.success) {
          setLessons(res.data);
          resetLessonForm();
          setMessage({ text: 'Cập nhật bài học thành công!', type: 'success' });
        }
      } else {
        const res = await axiosClient.post(`/courses/${id}/lessons`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.success) {
          setLessons((prev) => [...prev, res.data]);
          resetLessonForm();
          setMessage({ text: 'Thêm bài học mới thành công!', type: 'success' });
        }
      }
    } catch (err) {
      setMessage({ text: err.message || 'Lỗi lưu bài học', type: 'error' });
    } finally {
      setAddingLesson(false);
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    const ok = await confirm({
      title: 'Xóa bài học',
      message: 'Bạn có chắc muốn xóa bài học này khỏi đề cương khóa học?',
      confirmText: 'Xóa bài học',
    });
    if (!ok) return;

    try {
      const res = await axiosClient.delete(`/courses/${id}/lessons/${lessonId}`);
      if (res.success) {
        setLessons(res.data);
        if (editingLessonId === lessonId) resetLessonForm();
        toast.info('Đã xóa bài học');
      }
    } catch (err) {
      toast.error(err.message || 'Xóa bài học thất bại');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <LoadingSpinner text="Đang tải dữ liệu khóa học..." />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Link
            to="/teacher/dashboard"
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {isEditMode ? 'Chỉnh sửa Khóa học & Bài giảng' : 'Tạo Khóa học mới'}
            </h1>
            <p className="text-xs text-slate-500">
              Điền thông tin khóa học và tải lên các tài liệu học tập
            </p>
          </div>
        </div>
      </div>

      {message.text && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl border text-sm flex items-center gap-2 ${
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

      {/* Course Info Form */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
        <h2 className="text-lg font-extrabold text-slate-900 mb-6">Thông tin Cơ bản Khóa học</h2>
        <form onSubmit={handleSubmitCourse} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Tiêu đề khóa học *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Lập trình Web Fullstack với MERN Stack"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Danh mục khóa học *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Trạng thái hiển thị
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              >
                <option value="published">Công khai (Sinh viên có thể đăng ký)</option>
                <option value="draft">Bản nháp (Tạm ẩn)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Ảnh đại diện (Thumbnail URL)
              </label>
              <input
                type="url"
                value={thumbnail}
                onChange={(e) => setThumbnail(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Mô tả chi tiết khóa học *
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Giới thiệu nội dung, mục tiêu đầu ra và đối tượng học viên..."
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              ></textarea>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-md shadow-indigo-600/20 flex items-center gap-2 transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {submitting ? 'Đang lưu...' : isEditMode ? 'Lưu thay đổi' : 'Tạo khóa học'}
            </motion.button>
          </div>
        </form>
      </div>

      {/* Lessons Management Section */}
      {isEditMode ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Quản lý Bài giảng & Tài liệu</h2>
              <p className="text-xs text-slate-500">Đăng tải, chỉnh sửa bài đọc, link video YouTube hoặc tài liệu PDF</p>
            </div>
            <span className="text-xs font-bold px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full">
              {lessons.length} bài giảng
            </span>
          </div>

          {/* Existing Lessons List */}
          {lessons.length > 0 ? (
            <div className="space-y-3">
              {lessons.map((lesson, idx) => (
                <div
                  key={lesson._id || idx}
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition-colors ${
                    editingLessonId === lesson._id
                      ? 'bg-indigo-50/70 border-indigo-300'
                      : 'bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                        lesson.type === 'video'
                          ? 'bg-rose-100 text-rose-700'
                          : lesson.type === 'pdf'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-indigo-100 text-indigo-700'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{lesson.title}</h4>
                      <p className="text-xs text-slate-500 capitalize">
                        Định dạng: {lesson.type} {lesson.fileName ? `• ${lesson.fileName}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEditLesson(lesson)}
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      title="Chỉnh sửa bài học"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteLesson(lesson._id)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Xóa bài học"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">Chưa có bài giảng nào trong khóa học này.</p>
          )}

          {/* Add / Edit Lesson Form */}
          <div className="p-6 rounded-2xl bg-indigo-50/40 border border-indigo-100 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-indigo-950 flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-indigo-600" />
                {editingLessonId ? 'Chỉnh sửa bài giảng' : 'Thêm bài giảng mới'}
              </h3>
              {editingLessonId && (
                <button
                  type="button"
                  onClick={resetLessonForm}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  Hủy sửa
                </button>
              )}
            </div>

            <form onSubmit={handleSaveLesson} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tiêu đề bài học *
                </label>
                <input
                  type="text"
                  required
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  placeholder="Ví dụ: Bài 1 - Giới thiệu kiến trúc MVC trong Express.js"
                  className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Loại tài liệu bài học:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setLessonType('video')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                      lessonType === 'video'
                        ? 'bg-rose-50 border-rose-400 text-rose-700'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    <PlayCircle className="w-3.5 h-3.5" />
                    Video Link
                  </button>
                  <button
                    type="button"
                    onClick={() => setLessonType('pdf')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                      lessonType === 'pdf'
                        ? 'bg-amber-50 border-amber-400 text-amber-800'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Tài liệu PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setLessonType('reading')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                      lessonType === 'reading'
                        ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    <BookMarked className="w-3.5 h-3.5" />
                    Bài đọc văn bản
                  </button>
                </div>
              </div>

              {lessonType === 'video' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Đường dẫn Video (YouTube URL hoặc link video trực tuyến):
                  </label>
                  <input
                    type="url"
                    value={lessonContent}
                    onChange={(e) => setLessonContent(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              )}

              {lessonType === 'pdf' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {editingLessonId ? 'Thay đổi file tài liệu PDF (Để trống nếu giữ nguyên):' : 'Tải lên file tài liệu PDF:'}
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setLessonFile(e.target.files[0])}
                    className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-amber-100 file:text-amber-800 hover:file:bg-amber-200 border border-slate-300 rounded-xl bg-white p-1"
                  />
                </div>
              )}

              {lessonType === 'reading' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nội dung bài đọc:
                  </label>
                  <textarea
                    rows={4}
                    value={lessonContent}
                    onChange={(e) => setLessonContent(e.target.value)}
                    placeholder="Nhập nội dung bài giảng, lý thuyết, đoạn code mẫu..."
                    className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  ></textarea>
                </div>
              )}

              <button
                type="submit"
                disabled={addingLesson}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {addingLesson ? 'Đang lưu...' : editingLessonId ? 'Cập nhật bài học' : 'Lưu bài học vào khóa'}
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="p-6 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-800">
          💡 <strong>Mẹo:</strong> Sau khi nhấn <strong>"Tạo khóa học"</strong>, bạn sẽ có thể đăng tải tài liệu PDF, video bài giảng và quản lý đề cương bài học tại đây.
        </div>
      )}
    </div>
  );
};

export default CourseEditor;
