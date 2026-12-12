import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axiosClient from '../../api/axiosClient';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import { resolveFileUrl } from '../../utils/fileUrl';
import { ModalBackdrop } from '../../components/MotionPrimitives';
import {
  FileCheck,
  PlusCircle,
  Users,
  Download,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Edit3,
  Trash2,
  Mail,
} from 'lucide-react';

const ManageAssignments = () => {
  const { toast, confirm } = useToast();
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('');
  const [submissions, setSubmissions] = useState([]);
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [viewMode, setViewMode] = useState('assignments'); // 'assignments' | 'students'
  const [loading, setLoading] = useState(true);

  // Create / Edit Assignment Modal
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [maxScore, setMaxScore] = useState(100);
  const [assignFile, setAssignFile] = useState(null);
  const [savingAssignment, setSavingAssignment] = useState(false);

  // Grade Modal
  const [gradingSubmission, setGradingSubmission] = useState(null);
  const [score, setScore] = useState('');
  const [feedback, setFeedback] = useState('');
  const [savingGrade, setSavingGrade] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axiosClient.get('/courses/teacher/my-courses');
        if (res.success && res.data.length > 0) {
          setCourses(res.data);
          setSelectedCourseId(res.data[0]._id);
        }
      } catch (err) {
        console.error('Error fetching teacher courses:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const fetchAssignments = async () => {
    if (!selectedCourseId) return;
    try {
      const res = await axiosClient.get(`/assignments/course/${selectedCourseId}`);
      if (res.success) {
        setAssignments(res.data);
        if (res.data.length > 0) {
          setSelectedAssignmentId((prev) =>
            res.data.some((a) => a._id === prev) ? prev : res.data[0]._id
          );
        } else {
          setSelectedAssignmentId('');
          setSubmissions([]);
        }
      }
    } catch (err) {
      console.error('Error fetching assignments:', err.message);
    }
  };

  const fetchEnrolledStudents = async () => {
    if (!selectedCourseId) return;
    try {
      const res = await axiosClient.get(`/enrollments/course/${selectedCourseId}/students`);
      if (res.success) {
        setEnrolledStudents(res.data);
      }
    } catch (err) {
      console.error('Error fetching enrolled students:', err.message);
    }
  };

  useEffect(() => {
    fetchAssignments();
    fetchEnrolledStudents();
  }, [selectedCourseId]);

  const fetchSubmissions = async () => {
    if (!selectedAssignmentId) return;
    try {
      const res = await axiosClient.get(`/submissions/assignment/${selectedAssignmentId}`);
      if (res.success) {
        setSubmissions(res.data);
      }
    } catch (err) {
      console.error('Error fetching submissions:', err.message);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [selectedAssignmentId]);

  const openCreateModal = () => {
    setEditingAssignment(null);
    setTitle('');
    setInstructions('');
    setDueDate('');
    setMaxScore(100);
    setAssignFile(null);
    setShowAssignmentModal(true);
  };

  const openEditModal = (assign, e) => {
    e.stopPropagation();
    setEditingAssignment(assign);
    setTitle(assign.title);
    setInstructions(assign.instructions);
    setDueDate(assign.dueDate ? new Date(assign.dueDate).toISOString().split('T')[0] : '');
    setMaxScore(assign.maxScore || 100);
    setAssignFile(null);
    setShowAssignmentModal(true);
  };

  const handleSaveAssignment = async (e) => {
    e.preventDefault();
    setSavingAssignment(true);
    setMessage({ text: '', type: '' });

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('instructions', instructions);
      formData.append('dueDate', dueDate);
      formData.append('maxScore', maxScore);
      if (assignFile) formData.append('file', assignFile);

      if (editingAssignment) {
        const res = await axiosClient.put(`/assignments/${editingAssignment._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.success) {
          setShowAssignmentModal(false);
          fetchAssignments();
          setMessage({ text: 'Cập nhật bài tập thành công!', type: 'success' });
        }
      } else {
        formData.append('courseId', selectedCourseId);
        const res = await axiosClient.post('/assignments', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.success) {
          setShowAssignmentModal(false);
          fetchAssignments();
          setMessage({ text: 'Tạo bài tập mới thành công!', type: 'success' });
        }
      }
    } catch (err) {
      setMessage({ text: err.message || 'Lỗi lưu bài tập', type: 'error' });
    } finally {
      setSavingAssignment(false);
    }
  };

  const handleDeleteAssignment = async (assignId, e) => {
    e.stopPropagation();
    const ok = await confirm({
      title: 'Xóa bài tập',
      message: 'Bạn có chắc muốn xóa bài tập này cùng toàn bộ bài nộp của sinh viên?',
      confirmText: 'Xóa bài tập',
    });
    if (!ok) return;

    try {
      const res = await axiosClient.delete(`/assignments/${assignId}`);
      if (res.success) {
        toast.success('Đã xóa bài tập thành công');
        fetchAssignments();
      }
    } catch (err) {
      toast.error(err.message || 'Xóa bài tập thất bại');
    }
  };

  const openGradeModal = (sub) => {
    setGradingSubmission(sub);
    setScore(sub.score !== null ? sub.score : '');
    setFeedback(sub.feedback || '');
  };

  const handleGradeSubmission = async (e) => {
    e.preventDefault();
    if (!gradingSubmission) return;

    setSavingGrade(true);
    try {
      const res = await axiosClient.put(`/submissions/${gradingSubmission._id}/grade`, {
        score: Number(score),
        feedback,
      });

      if (res.success) {
        setSubmissions((prev) =>
          prev.map((s) => (s._id === gradingSubmission._id ? { ...s, ...res.data, student: s.student } : s))
        );
        setGradingSubmission(null);
        fetchAssignments();
        toast.success('Đã lưu điểm và nhận xét cho sinh viên!');
      }
    } catch (err) {
      toast.error(err.message || 'Lỗi khi chấm điểm');
    } finally {
      setSavingGrade(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <LoadingSpinner text="Đang tải danh sách bài tập..." />
      </div>
    );
  }

  const currentAssignment = assignments.find((a) => a._id === selectedAssignmentId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <FileCheck className="w-8 h-8 text-indigo-600" />
            Quản lý Bài tập, Sinh viên & Chấm điểm
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Giao bài tập, theo dõi sinh viên đã ghi danh và chấm điểm bài nộp
          </p>
        </div>

        {courses.length > 0 && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={openCreateModal}
            className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 flex items-center gap-2 self-start sm:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            Giao bài tập mới
          </motion.button>
        )}
      </div>

      {message.text && (
        <div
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
        </div>
      )}

      {/* Course Selector + View Switcher */}
      {courses.length > 0 ? (
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider whitespace-nowrap">
              Chọn lớp học:
            </label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full sm:w-96 px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center bg-slate-100 p-1 rounded-xl self-start md:self-auto">
            <button
              onClick={() => setViewMode('assignments')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'assignments'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bài tập & Chấm điểm ({assignments.length})
            </button>
            <button
              onClick={() => setViewMode('students')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                viewMode === 'students'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Sinh viên đã ghi danh ({enrolledStudents.length})
            </button>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center bg-white rounded-3xl border border-slate-200">
          <p className="text-slate-500 text-sm">Bạn chưa có khóa học nào để giao bài tập.</p>
        </div>
      )}

      {/* View 1: Assignments & Submissions */}
      {courses.length > 0 && viewMode === 'assignments' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: List of assignments */}
          <div className="lg:col-span-1 space-y-3">
            <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider">
              Bài tập trong lớp ({assignments.length})
            </h3>

            {assignments.length > 0 ? (
              <div className="space-y-2">
                {assignments.map((assign) => {
                  const isSelected = selectedAssignmentId === assign._id;
                  return (
                    <div
                      key={assign._id}
                      onClick={() => setSelectedAssignmentId(assign._id)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                        isSelected
                          ? 'bg-indigo-50/80 border-indigo-500 shadow-sm'
                          : 'bg-white border-slate-200/80 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                          {assign.maxScore} điểm
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                          {assign.submissionCount || 0} bài nộp ({assign.gradedCount || 0} đã chấm)
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-slate-900">{assign.title}</h4>
                      <div className="flex items-center justify-between pt-1">
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          Hạn: {new Date(assign.dueDate).toLocaleDateString('vi-VN')}
                        </p>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => openEditModal(assign, e)}
                            className="p-1 text-slate-400 hover:text-indigo-600 rounded"
                            title="Sửa bài tập"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteAssignment(assign._id, e)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded"
                            title="Xóa bài tập"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">Khóa này chưa có bài tập nào.</p>
            )}
          </div>

          {/* Right Column: Submissions Table */}
          <div className="lg:col-span-2 space-y-6">
            {currentAssignment ? (
              <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                      Danh sách bài nộp của sinh viên
                    </span>
                    <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                      {currentAssignment.title}
                    </h3>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 bg-slate-100 text-slate-700 rounded-full self-start sm:self-auto">
                    {submissions.length} bài nộp
                  </span>
                </div>

                {submissions.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                          <th className="py-3.5 px-6">Sinh viên</th>
                          <th className="py-3.5 px-4">Thời gian nộp</th>
                          <th className="py-3.5 px-4">Tài liệu đính kèm</th>
                          <th className="py-3.5 px-4 text-center">Điểm số</th>
                          <th className="py-3.5 px-6 text-right">Chấm điểm</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {submissions.map((sub) => (
                          <tr key={sub._id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-4 px-6">
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={sub.student?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${sub.student?.fullName}`}
                                  alt={sub.student?.fullName}
                                  className="w-8 h-8 rounded-full bg-slate-200 object-cover"
                                />
                                <div>
                                  <h5 className="font-bold text-slate-900">{sub.student?.fullName}</h5>
                                  <p className="text-xs text-slate-500">{sub.student?.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-xs text-slate-600">
                              {new Date(sub.submittedAt).toLocaleString('vi-VN')}
                            </td>
                            <td className="py-4 px-4 text-xs">
                              {sub.fileUrl ? (
                                <a
                                  href={resolveFileUrl(sub.fileUrl)}
                                  target="_blank"
                                  rel="noreferrer"
                                  download
                                  className="font-bold text-indigo-600 hover:underline flex items-center gap-1"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  {sub.fileName || 'Tệp nộp'}
                                </a>
                              ) : (
                                <span className="text-slate-400">Nộp văn bản</span>
                              )}
                            </td>
                            <td className="py-4 px-4 text-center">
                              {sub.status === 'graded' ? (
                                <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">
                                  {sub.score} / {currentAssignment.maxScore}
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                                  Chờ chấm
                                </span>
                              )}
                            </td>
                            <td className="py-4 px-6 text-right">
                              <button
                                onClick={() => openGradeModal(sub)}
                                className="px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors"
                              >
                                {sub.status === 'graded' ? 'Chấm lại' : 'Chấm điểm'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-8 text-center text-slate-500 text-sm">
                    Chưa có sinh viên nào nộp bài tập này.
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8 text-center bg-white rounded-3xl border border-slate-200">
                <p className="text-slate-500 text-sm">Vui lòng chọn hoặc giao bài tập mới.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* View 2: Enrolled Students in Selected Course */}
      {courses.length > 0 && viewMode === 'students' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-slate-900">
              Danh sách Sinh viên đã ghi danh ({enrolledStudents.length})
            </h3>
          </div>
          {enrolledStudents.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                    <th className="py-3.5 px-6">Sinh viên</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Ngày ghi danh</th>
                    <th className="py-3.5 px-6">Tiến độ bài học</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {enrolledStudents.map((item) => {
                    const pct =
                      item.totalLessons > 0
                        ? Math.round((item.completedLessonsCount / item.totalLessons) * 100)
                        : 0;
                    return (
                      <tr key={item._id} className="hover:bg-slate-50/70">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <img
                              src={
                                item.student?.avatar ||
                                `https://api.dicebear.com/7.x/initials/svg?seed=${item.student?.fullName || 'S'}`
                              }
                              alt={item.student?.fullName}
                              className="w-9 h-9 rounded-full bg-slate-200 object-cover"
                            />
                            <span className="font-bold text-slate-900">{item.student?.fullName}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Mail className="w-3.5 h-3.5 text-slate-400" />
                            {item.student?.email}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-xs text-slate-500">
                          {new Date(item.enrolledAt).toLocaleDateString('vi-VN')}
                        </td>
                        <td className="py-4 px-6 w-60">
                          <div className="flex items-center justify-between text-xs font-bold mb-1">
                            <span className={pct === 100 ? 'text-emerald-600' : 'text-indigo-600'}>
                              {pct}%
                            </span>
                            <span className="text-slate-500">
                              {item.completedLessonsCount}/{item.totalLessons} bài
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                pct === 100 ? 'bg-emerald-500' : 'bg-indigo-600'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-500 text-sm">
              Chưa có sinh viên nào ghi danh vào lớp học này.
            </div>
          )}
        </div>
      )}

      {/* Modal: Giao / Chỉnh sửa bài tập */}
      <ModalBackdrop
        isOpen={showAssignmentModal}
        onClose={() => setShowAssignmentModal(false)}
        maxWidthClass="max-w-lg"
      >
        <div className="p-6 sm:p-8 space-y-5">
          <h3 className="text-xl font-extrabold text-slate-900">
            {editingAssignment ? 'Chỉnh sửa bài tập' : 'Giao bài tập mới'}
          </h3>

          <form onSubmit={handleSaveAssignment} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tiêu đề bài tập *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Bài tập 1: Xây dựng Schema MongoDB & Controllers"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Yêu cầu / Hướng dẫn làm bài *
              </label>
              <textarea
                rows={4}
                required
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Mô tả cụ thể yêu cầu nộp bài, định dạng file, tiêu chí chấm..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              ></textarea>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Hạn nộp bài *
                </label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Thang điểm tối đa
                </label>
                <input
                  type="number"
                  value={maxScore}
                  onChange={(e) => setMaxScore(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tệp đính kèm hướng dẫn (Tùy chọn):
              </label>
              <input
                type="file"
                onChange={(e) => setAssignFile(e.target.files[0])}
                className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 border border-slate-200 rounded-xl bg-slate-50 p-1"
              />
            </div>

            <div className="pt-4 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAssignmentModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={savingAssignment}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all disabled:opacity-50"
              >
                {savingAssignment ? 'Đang lưu...' : editingAssignment ? 'Lưu cập nhật' : 'Giao bài tập'}
              </button>
            </div>
          </form>
        </div>
      </ModalBackdrop>

      {/* Modal: Chấm điểm bài nộp */}
      <ModalBackdrop
        isOpen={Boolean(gradingSubmission)}
        onClose={() => setGradingSubmission(null)}
        maxWidthClass="max-w-lg"
      >
        {gradingSubmission && (
          <div className="p-6 sm:p-8 space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Chấm điểm bài nộp
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                Sinh viên: {gradingSubmission.student?.fullName}
              </h3>
              <p className="text-xs text-slate-500">{gradingSubmission.student?.email}</p>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
              <h4 className="text-xs font-bold text-slate-600 uppercase">Nội dung bài làm:</h4>
              <p className="text-slate-800 text-sm whitespace-pre-line">
                {gradingSubmission.textSubmission || '(Không có nội dung văn bản)'}
              </p>
              {gradingSubmission.fileUrl && (
                <div className="pt-2">
                  <a
                    href={resolveFileUrl(gradingSubmission.fileUrl)}
                    target="_blank"
                    rel="noreferrer"
                    download
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline"
                  >
                    <Download className="w-4 h-4" />
                    Tải tệp bài nộp: {gradingSubmission.fileName || 'Tệp tin'}
                  </a>
                </div>
              )}
            </div>

            <form onSubmit={handleGradeSubmission} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Điểm số (Thang điểm: {currentAssignment?.maxScore || 100}) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  max={currentAssignment?.maxScore || 100}
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  placeholder="Nhập số điểm..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nhận xét & Lời khuyên của giảng viên:
                </label>
                <textarea
                  rows={3}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Ví dụ: Bài làm tốt, logic xử lý rõ ràng. Cần chú ý thêm xử lý ngoại lệ..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                ></textarea>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setGradingSubmission(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={savingGrade}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all disabled:opacity-50"
                >
                  {savingGrade ? 'Đang lưu điểm...' : 'Xác nhận Điểm số'}
                </button>
              </div>
            </form>
          </div>
        )}
      </ModalBackdrop>
    </div>
  );
};

export default ManageAssignments;
