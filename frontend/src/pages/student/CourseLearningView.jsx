import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axiosClient from '../../api/axiosClient';
import LoadingSpinner from '../../components/LoadingSpinner';
import LessonDiscussion from '../../components/LessonDiscussion';
import CertificateModal from '../../components/CertificateModal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { resolveFileUrl } from '../../utils/fileUrl';
import { getDeadlineBadge } from '../../utils/deadline';
import { CircularProgressRing, CelebrationBurst } from '../../components/MotionPrimitives';
import {
  PlayCircle,
  FileText,
  CheckCircle2,
  Circle,
  Download,
  Upload,
  AlertCircle,
  Award,
  ChevronLeft,
  Calendar,
  Send,
  Clock,
  ExternalLink,
  Eye,
  Lock,
} from 'lucide-react';

const CourseLearningView = () => {
  const { id } = useParams();
  const { user, isAdmin, isStudent } = useAuth();
  const { toast } = useToast();
  const [course, setCourse] = useState(null);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('lesson');
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);
  const [celebrateKey, setCelebrateKey] = useState(0);

  // Assignment submission state
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissionText, setSubmissionText] = useState('');
  const [submissionFile, setSubmissionFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const fetchCourseData = async () => {
    try {
      const courseRes = await axiosClient.get(`/courses/${id}`);
      if (courseRes.success) {
        setCourse(courseRes.data);
        if (courseRes.data.enrollment) {
          setCompletedLessons(courseRes.data.enrollment.completedLessons || []);
        }
      }

      const assignRes = await axiosClient.get(`/assignments/course/${id}`);
      if (assignRes.success) {
        setAssignments(assignRes.data);
        if (assignRes.data.length > 0) {
          setSelectedAssignment(assignRes.data[0]);
          if (assignRes.data[0].mySubmission) {
            setSubmissionText(assignRes.data[0].mySubmission.textSubmission || '');
          }
        }
      }
    } catch (err) {
      console.error('Error fetching course:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseData();
  }, [id]);

  useEffect(() => {
    setShowPdfPreview(false);
  }, [activeLessonIndex]);

  const toggleLessonProgress = async (lessonId) => {
    const wasCompleted = completedLessons.includes(lessonId);
    try {
      const res = await axiosClient.post(`/enrollments/${id}/toggle-lesson`, {
        lessonId,
      });
      if (res.success) {
        setCompletedLessons(res.data);
        if (!wasCompleted) {
          setCelebrateKey(Date.now());
          toast.success('Đã đánh dấu hoàn thành bài học!');
        } else {
          toast.info('Đã bỏ đánh dấu hoàn thành bài học');
        }
      }
    } catch (err) {
      toast.error(err.message || 'Không thể cập nhật tiến độ');
    }
  };

  const handleSelectAssignment = (assign) => {
    setSelectedAssignment(assign);
    setSubmissionText(assign.mySubmission?.textSubmission || '');
    setSubmissionFile(null);
    setMessage({ text: '', type: '' });
  };

  const handleSubmitAssignment = async (e) => {
    e.preventDefault();
    if (!selectedAssignment) return;

    setSubmitting(true);
    setMessage({ text: '', type: '' });

    try {
      const formData = new FormData();
      formData.append('assignmentId', selectedAssignment._id);
      if (submissionText !== undefined) formData.append('textSubmission', submissionText);
      if (submissionFile) formData.append('file', submissionFile);

      const res = await axiosClient.post('/submissions', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.success) {
        setCelebrateKey(Date.now());
        toast.success('Nộp bài tập thành công!');
        setMessage({
          text: 'Nộp bài tập thành công!',
          type: 'success',
        });
        const assignRes = await axiosClient.get(`/assignments/course/${id}`);
        if (assignRes.success) {
          setAssignments(assignRes.data);
          const updated = assignRes.data.find((a) => a._id === selectedAssignment._id);
          if (updated) setSelectedAssignment(updated);
        }
      }
    } catch (err) {
      setMessage({
        text: err.message || 'Lỗi khi nộp bài tập',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getYoutubeEmbedUrl = (url) => {
    if (!url) return '';
    try {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
      const match = url.match(regExp);
      return match && match[2].length === 11
        ? `https://www.youtube.com/embed/${match[2]}`
        : url;
    } catch {
      return url;
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <LoadingSpinner text="Đang tải phòng học trực tuyến..." />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-600">Không tìm thấy khóa học</p>
      </div>
    );
  }

  const isCourseManager =
    isAdmin || (course.teacher?._id && course.teacher._id === user?._id);

  if (!course.isEnrolled && !isCourseManager) {
    return (
      <div className="max-w-lg mx-auto my-16 p-8 bg-white rounded-3xl border border-slate-200 shadow-sm text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900">Bạn chưa ghi danh vào lớp học này</h2>
        <p className="text-sm text-slate-600">
          Vui lòng đăng ký ghi danh khóa học <strong>{course.title}</strong> để truy cập bài giảng và nộp bài tập.
        </p>
        <Link
          to={`/courses/${course._id}`}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 transition-colors"
        >
          Đến trang chi tiết & Ghi danh
        </Link>
      </div>
    );
  }

  const currentLesson = course.lessons?.[activeLessonIndex];
  const totalLessons = course.lessons?.length || 0;
  const progressPercent =
    totalLessons > 0 ? Math.round((completedLessons.length / totalLessons) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <CelebrationBurst triggerKey={celebrateKey} />

      {/* Top Bar Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Link
            to={isCourseManager ? '/teacher/dashboard' : '/student/my-courses'}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            title="Quay lại"
          >
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {course.title}
            </h1>
            <p className="text-xs text-slate-500">Giảng viên: {course.teacher?.fullName}</p>
          </div>
        </div>

        {/* Animated Tab Switcher */}
        <div className="flex items-center bg-slate-100 p-1 rounded-2xl self-start sm:self-auto">
          {[
            { id: 'lesson', label: `Nội dung Bài học (${totalLessons})` },
            { id: 'assignments', label: `Bài tập & Điểm số (${assignments.length})` },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-colors z-10 ${
                  active ? 'text-indigo-700' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="learning-tab-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 bg-white rounded-xl shadow-sm -z-10"
                  />
                )}
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Learning Layout */}
      {activeTab === 'lesson' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Stage: Lesson Content (2 Cols) */}
          <div className="lg:col-span-2 space-y-6">
            <AnimatePresence mode="wait">
              {currentLesson ? (
                <motion.div
                  key={currentLesson._id || activeLessonIndex}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden p-6 sm:p-8 space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          currentLesson.type === 'video'
                            ? 'bg-rose-50 text-rose-700'
                            : currentLesson.type === 'pdf'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-indigo-50 text-indigo-700'
                        }`}
                      >
                        {currentLesson.type === 'video'
                          ? 'Video bài giảng'
                          : currentLesson.type === 'pdf'
                          ? 'Tài liệu PDF'
                          : 'Bài đọc văn bản'}
                      </span>
                      <span className="text-xs text-slate-400">
                        Bài {activeLessonIndex + 1} / {totalLessons}
                      </span>
                    </div>

                    {/* Mark complete button (Student only) */}
                    {isStudent && (
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => toggleLessonProgress(currentLesson._id)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                          completedLessons.includes(currentLesson._id)
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {completedLessons.includes(currentLesson._id) ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            Đã hoàn thành
                          </>
                        ) : (
                          <>
                            <Circle className="w-4 h-4 text-slate-400" />
                            Đánh dấu đã học
                          </>
                        )}
                      </motion.button>
                    )}
                  </div>

                  <h2 className="text-2xl font-extrabold text-slate-900">
                    {currentLesson.title}
                  </h2>

                  {/* Video Render */}
                  {currentLesson.type === 'video' && (
                    <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-inner">
                      {currentLesson.content?.includes('youtube') || currentLesson.content?.includes('youtu.be') ? (
                        <iframe
                          src={getYoutubeEmbedUrl(currentLesson.content)}
                          title={currentLesson.title}
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        ></iframe>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-white p-6 text-center">
                          <PlayCircle className="w-16 h-16 text-indigo-400 mb-3" />
                          <p className="text-sm font-semibold mb-3">Video liên kết ngoài:</p>
                          <a
                            href={currentLesson.content}
                            target="_blank"
                            rel="noreferrer"
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-xs font-bold flex items-center gap-2"
                          >
                            Mở video trong tab mới
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {/* PDF Render */}
                  {currentLesson.type === 'pdf' && (
                    <div className="space-y-4">
                      <div className="p-8 rounded-2xl bg-gradient-to-br from-amber-50/60 to-orange-50/40 border border-amber-200/80 text-center space-y-4">
                        <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto shadow-sm">
                          <FileText className="w-8 h-8" />
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 text-lg">
                            {currentLesson.fileName || 'Tài liệu học tập PDF'}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">
                            Tài liệu slide bài giảng hoặc giáo trình do giảng viên cung cấp
                          </p>
                        </div>

                        {currentLesson.fileUrl ? (
                          <div className="flex flex-wrap items-center justify-center gap-3">
                            <a
                              href={resolveFileUrl(currentLesson.fileUrl)}
                              target="_blank"
                              rel="noreferrer"
                              download
                              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm shadow-md shadow-amber-600/20 transition-all"
                            >
                              <Download className="w-4 h-4" />
                              Tải xuống tài liệu PDF
                            </a>
                            <button
                              type="button"
                              onClick={() => setShowPdfPreview(!showPdfPreview)}
                              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-amber-300 text-amber-800 hover:bg-amber-50 font-bold text-sm transition-all"
                            >
                              <Eye className="w-4 h-4" />
                              {showPdfPreview ? 'Ẩn xem trước' : 'Xem trực tiếp'}
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-100 text-amber-800 text-xs font-bold">
                            Tài liệu mẫu đính kèm trong khóa học (Chưa có tệp tải lên)
                          </div>
                        )}
                      </div>

                      {showPdfPreview && currentLesson.fileUrl && (
                        <div className="rounded-2xl overflow-hidden border border-slate-200 h-[520px] bg-slate-100">
                          <iframe
                            src={resolveFileUrl(currentLesson.fileUrl)}
                            title={currentLesson.fileName || 'PDF Preview'}
                            className="w-full h-full border-0"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Reading / Text Render */}
                  {currentLesson.type === 'reading' && (
                    <div className="prose prose-slate max-w-none bg-slate-50 p-6 rounded-2xl border border-slate-200/80">
                      <p className="text-slate-700 text-base leading-relaxed whitespace-pre-line">
                        {currentLesson.content || 'Nội dung bài đọc chưa được cập nhật.'}
                      </p>
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="p-8 text-center bg-white rounded-3xl border border-slate-200">
                  <p className="text-slate-500">Chưa có bài học nào trong khóa này.</p>
                </div>
              )}
            </AnimatePresence>

            {/* Lesson Discussion & Q&A */}
            {currentLesson?._id && (
              <LessonDiscussion
                courseId={course._id}
                lessonId={currentLesson._id}
                courseTeacherId={course.teacher?._id}
              />
            )}
          </div>

          {/* Right Sidebar: Progress Ring + Lessons List (1 Col) */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4 sticky top-24">
              <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Tiến độ học tập
                  </p>
                  <p className="text-sm font-extrabold text-slate-900 mt-1">
                    {completedLessons.length} / {totalLessons} bài giảng
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {progressPercent === 100
                      ? 'Xuất sắc! Bạn đã hoàn thành khóa học 🎉'
                      : 'Hoàn thành bài học để tăng tiến độ'}
                  </p>
                </div>
                <CircularProgressRing progress={progressPercent} size={70} strokeWidth={6} />
              </div>

              {isStudent && progressPercent === 100 && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setShowCertificate(true)}
                  className="w-full py-2.5 px-4 rounded-2xl text-xs font-extrabold text-amber-900 bg-gradient-to-r from-amber-100 via-yellow-50 to-amber-100 hover:from-amber-200 hover:to-yellow-100 border border-amber-300 shadow-sm flex items-center justify-center gap-2 transition-all"
                >
                  <Award className="w-4 h-4 text-amber-600" />
                  Nhận Chứng nhận Hoàn thành
                </motion.button>
              )}

              <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">
                Danh sách bài giảng
              </h3>

              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {course.lessons?.map((lesson, idx) => {
                  const isDone = completedLessons.includes(lesson._id);
                  const isCurrent = activeLessonIndex === idx;

                  return (
                    <motion.button
                      key={lesson._id || idx}
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => setActiveLessonIndex(idx)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                        isCurrent
                          ? 'bg-indigo-50/80 border-indigo-400 shadow-sm'
                          : 'bg-white border-slate-200/70 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                            lesson.type === 'video'
                              ? 'bg-rose-100 text-rose-700'
                              : lesson.type === 'pdf'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-indigo-100 text-indigo-700'
                          }`}
                        >
                          {idx + 1}
                        </div>
                        <span className={`text-xs font-bold truncate ${isCurrent ? 'text-indigo-950' : 'text-slate-800'}`}>
                          {lesson.title}
                        </span>
                      </div>

                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300 flex-shrink-0" />
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Tab 2: Assignments & Submissions */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Assignment list */}
          <div className="lg:col-span-1 space-y-3">
            <h3 className="font-bold text-base text-slate-900 mb-2">
              Danh sách Bài tập ({assignments.length})
            </h3>
            {assignments.length > 0 ? (
              assignments.map((assign) => {
                const isSelected = selectedAssignment?._id === assign._id;
                const isGraded = assign.mySubmission?.status === 'graded';
                const isSubmitted = !!assign.mySubmission;
                const deadline = getDeadlineBadge(assign.dueDate, isSubmitted);

                return (
                  <motion.div
                    key={assign._id}
                    whileHover={{ y: -2 }}
                    onClick={() => handleSelectAssignment(assign)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                      isSelected
                        ? 'bg-indigo-50/70 border-indigo-500 shadow-sm'
                        : 'bg-white border-slate-200/80 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        Thang điểm: {assign.maxScore}
                      </span>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${deadline.className}`}>
                        {deadline.label}
                      </span>
                      {isGraded ? (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          Đã chấm: {assign.mySubmission.score}/{assign.maxScore}
                        </span>
                      ) : isSubmitted ? (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          Đã nộp bài
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                          Chưa nộp
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-sm text-slate-900">{assign.title}</h4>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Hạn nộp: {new Date(assign.dueDate).toLocaleDateString('vi-VN')}
                    </p>
                  </motion.div>
                );
              })
            ) : (
              <p className="text-sm text-slate-500 italic">Khóa học chưa có bài tập nào.</p>
            )}
          </div>

          {/* Assignment Detail & Submission Form */}
          <div className="lg:col-span-2 space-y-6">
            {selectedAssignment ? (
              <motion.div
                key={selectedAssignment._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                      Chi tiết bài tập
                    </span>
                    <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Hạn nộp: {new Date(selectedAssignment.dueDate).toLocaleString('vi-VN')}
                    </span>
                  </div>
                  <h2 className="text-2xl font-extrabold text-slate-900">
                    {selectedAssignment.title}
                  </h2>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  <div>
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Yêu cầu / Hướng dẫn:
                    </h4>
                    <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line">
                      {selectedAssignment.instructions}
                    </p>
                  </div>

                  {/* Teacher attachment download */}
                  {selectedAssignment.fileAttachment && (
                    <div className="pt-3 border-t border-slate-200/80">
                      <a
                        href={resolveFileUrl(selectedAssignment.fileAttachment)}
                        target="_blank"
                        rel="noreferrer"
                        download
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 text-xs font-bold shadow-sm transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        Tải tệp hướng dẫn: {selectedAssignment.fileName || 'Tài liệu đính kèm'}
                      </a>
                    </div>
                  )}
                </div>

                {/* Graded Feedback Box */}
                {selectedAssignment.mySubmission?.status === 'graded' && (
                  <motion.div
                    initial={{ scale: 0.96, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Award className="w-6 h-6 text-emerald-600" />
                        <h4 className="font-bold text-emerald-900 text-base">Kết quả Chấm điểm</h4>
                      </div>
                      <span className="text-lg font-extrabold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-xl">
                        {selectedAssignment.mySubmission.score} / {selectedAssignment.maxScore} điểm
                      </span>
                    </div>
                    {selectedAssignment.mySubmission.feedback && (
                      <p className="text-xs text-emerald-800 mt-2 italic bg-white/60 p-3 rounded-xl border border-emerald-100">
                        <strong>Nhận xét của Giảng viên:</strong> "{selectedAssignment.mySubmission.feedback}"
                      </p>
                    )}
                  </motion.div>
                )}

                {/* Submission Form */}
                <form onSubmit={handleSubmitAssignment} className="space-y-4 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Upload className="w-4 h-4 text-indigo-600" />
                      {selectedAssignment.mySubmission ? 'Cập nhật bài nộp của bạn' : 'Nộp bài tập'}
                    </h4>
                    {selectedAssignment.mySubmission?.submittedAt && (
                      <span className="text-[11px] text-slate-500">
                        Lần nộp cuối: {new Date(selectedAssignment.mySubmission.submittedAt).toLocaleString('vi-VN')}
                      </span>
                    )}
                  </div>

                  {message.text && (
                    <div
                      className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
                        message.type === 'success'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-rose-50 border-rose-200 text-rose-700'
                      }`}
                    >
                      {message.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-rose-600" />
                      )}
                      <span>{message.text}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Nội dung trả lời / Link mã nguồn GitHub / Báo cáo:
                    </label>
                    <textarea
                      rows={4}
                      value={submissionText}
                      onChange={(e) => setSubmissionText(e.target.value)}
                      placeholder="Nhập nội dung bài làm hoặc dán link repository GitHub của bạn tại đây..."
                      className="w-full p-3.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                    ></textarea>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Đính kèm tệp tin (File ZIP, PDF, Word - Tối đa 25MB):
                    </label>
                    <input
                      type="file"
                      onChange={(e) => setSubmissionFile(e.target.files[0])}
                      className="block w-full text-xs text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer border border-slate-200 rounded-xl bg-slate-50 p-1"
                    />
                    {selectedAssignment.mySubmission?.fileName && (
                      <p className="text-[11px] text-slate-500 mt-1">
                        Tệp đã nộp trước đó:{' '}
                        <a
                          href={resolveFileUrl(selectedAssignment.mySubmission.fileUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="font-bold text-indigo-600 hover:underline"
                        >
                          {selectedAssignment.mySubmission.fileName}
                        </a>
                      </p>
                    )}
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-600/20 transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    {submitting ? 'Đang gửi bài...' : selectedAssignment.mySubmission ? 'Cập nhật lại bài nộp' : 'Nộp bài ngay'}
                  </motion.button>
                </form>
              </motion.div>
            ) : (
              <p className="text-sm text-slate-500">Vui lòng chọn một bài tập từ danh sách bên trái.</p>
            )}
          </div>
        </div>
      )}

      <CertificateModal
        isOpen={showCertificate}
        onClose={() => setShowCertificate(false)}
        studentName={user?.fullName}
        courseTitle={course?.title}
        teacherName={course?.teacher?.fullName}
        courseId={course?._id}
      />
    </div>
  );
};

export default CourseLearningView;
