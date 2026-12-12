import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axiosClient from '../../api/axiosClient';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  AnimatedCounter,
  CircularProgressRing,
  StaggerContainer,
  StaggerItem,
} from '../../components/MotionPrimitives';
import { getDeadlineBadge } from '../../utils/deadline';
import { Award, CheckCircle2, Clock, FileCheck, ArrowRight, Calendar } from 'lucide-react';

const MyGrades = () => {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({
    totalAssignments: 0,
    submittedCount: 0,
    gradedCount: 0,
    averagePercent: 0,
  });
  const [filter, setFilter] = useState('all'); // 'all' | 'graded' | 'pending' | 'unsubmitted'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGrades = async () => {
      try {
        const res = await axiosClient.get('/submissions/my-grades');
        if (res.success) {
          setItems(res.data.items);
          setSummary(res.data.summary);
        }
      } catch (err) {
        console.error('Error fetching grades:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchGrades();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <LoadingSpinner text="Đang tổng hợp bảng điểm và bài tập..." />
      </div>
    );
  }

  const filteredItems = items.filter((item) => {
    if (filter === 'graded') return item.mySubmission?.status === 'graded';
    if (filter === 'pending') return item.mySubmission && item.mySubmission.status !== 'graded';
    if (filter === 'unsubmitted') return !item.mySubmission;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Award className="w-8 h-8 text-indigo-600" />
            Bảng điểm & Lịch nộp bài
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Tổng hợp điểm số, nhận xét giảng viên và hạn nộp bài tập của các môn đã ghi danh
          </p>
        </div>
      </motion.div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Điểm trung bình</p>
            <p className="text-2xl font-extrabold text-indigo-600 mt-1">
              <AnimatedCounter value={summary.averagePercent} suffix="%" />
            </p>
          </div>
          <CircularProgressRing progress={summary.averagePercent} size={62} strokeWidth={6} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Tổng bài tập</p>
            <h3 className="text-2xl font-extrabold text-slate-900">
              <AnimatedCounter value={summary.totalAssignments} />
            </h3>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Đã nộp bài</p>
            <h3 className="text-2xl font-extrabold text-slate-900">
              <AnimatedCounter value={summary.submittedCount} />
            </h3>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Đã có điểm</p>
            <h3 className="text-2xl font-extrabold text-slate-900">
              <AnimatedCounter value={summary.gradedCount} />
            </h3>
          </div>
        </motion.div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm">
        {[
          { id: 'all', label: `Tất cả (${items.length})` },
          { id: 'graded', label: `Đã chấm điểm (${summary.gradedCount})` },
          { id: 'pending', label: `Chờ chấm (${summary.submittedCount - summary.gradedCount})` },
          { id: 'unsubmitted', label: `Chưa nộp (${summary.totalAssignments - summary.submittedCount})` },
        ].map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-colors z-10 ${
                active ? 'text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="grades-filter-pill"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="absolute inset-0 bg-indigo-600 rounded-xl -z-10"
                />
              )}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Assignments & Grades List */}
      {filteredItems.length > 0 ? (
        <StaggerContainer className="space-y-4">
          {filteredItems.map((item) => {
            const isSubmitted = Boolean(item.mySubmission);
            const isGraded = item.mySubmission?.status === 'graded';
            const deadline = getDeadlineBadge(item.dueDate, isSubmitted);

            return (
              <StaggerItem key={item._id}>
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-indigo-300 transition-colors">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                        {item.course?.title || 'Khóa học'}
                      </span>
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${deadline.className}`}>
                        {deadline.label}
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      Hạn nộp: {new Date(item.dueDate).toLocaleString('vi-VN')}
                    </p>

                    {isGraded && item.mySubmission?.feedback && (
                      <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200/80 rounded-xl p-3 mt-2">
                        <strong>Nhận xét:</strong> "{item.mySubmission.feedback}"
                      </p>
                    )}
                  </div>

                  <div className="flex sm:flex-row md:flex-col items-center md:items-end justify-between gap-3">
                    {isGraded ? (
                      <div className="text-right">
                        <span className="inline-block px-3.5 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-sm font-extrabold">
                          {item.mySubmission.score} / {item.maxScore} điểm
                        </span>
                      </div>
                    ) : isSubmitted ? (
                      <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                        Đã nộp (Chờ chấm)
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
                        Chưa nộp bài
                      </span>
                    )}

                    <Link
                      to={`/courses/${item.course?._id}/learn`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800"
                    >
                      Vào lớp làm bài
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      ) : (
        <div className="p-10 text-center bg-white rounded-3xl border border-slate-200">
          <p className="text-slate-500 text-sm">Không có bài tập nào trong mục này.</p>
        </div>
      )}
    </div>
  );
};

export default MyGrades;
