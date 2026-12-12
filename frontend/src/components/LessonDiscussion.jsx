import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { MessageSquare, Send, Trash2 } from 'lucide-react';

const LessonDiscussion = ({ courseId, lessonId, courseTeacherId }) => {
  const { user } = useAuth();
  const { toast, confirm } = useToast();
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    if (!courseId || !lessonId) return;
    const fetchComments = async () => {
      setLoading(true);
      try {
        const res = await axiosClient.get(`/comments/course/${courseId}/lesson/${lessonId}`);
        if (res.success) {
          setComments(res.data);
        }
      } catch (err) {
        console.error('Error fetching comments:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, [courseId, lessonId]);

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setPosting(true);
    try {
      const res = await axiosClient.post('/comments', {
        courseId,
        lessonId,
        content: content.trim(),
      });
      if (res.success) {
        setComments((prev) => [res.data, ...prev]);
        setContent('');
        toast.success('Đã đăng bình luận thảo luận!');
      }
    } catch (err) {
      toast.error(err.message || 'Không thể gửi bình luận');
    } finally {
      setPosting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    const ok = await confirm({
      title: 'Xóa bình luận',
      message: 'Bạn có chắc chắn muốn xóa bình luận này khỏi cuộc thảo luận?',
      confirmText: 'Xóa',
    });
    if (!ok) return;

    try {
      const res = await axiosClient.delete(`/comments/${commentId}`);
      if (res.success) {
        setComments((prev) => prev.filter((c) => c._id !== commentId));
        toast.info('Đã xóa bình luận');
      }
    } catch (err) {
      toast.error(err.message || 'Xóa bình luận thất bại');
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Thảo luận & Hỏi đáp bài học
            </h3>
            <p className="text-xs text-slate-500">
              Đặt câu hỏi hoặc trao đổi kiến thức cùng Giảng viên và Sinh viên trong lớp
            </p>
          </div>
        </div>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
          {comments.length} bình luận
        </span>
      </div>

      {/* Post comment form */}
      <form onSubmit={handlePostComment} className="space-y-3">
        <textarea
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Đặt câu hỏi về bài giảng này hoặc chia sẻ ghi chú của bạn..."
          className="w-full p-3.5 bg-slate-50 border border-slate-300 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
        />
        <div className="flex justify-end">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={posting || !content.trim()}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            {posting ? 'Đang gửi...' : 'Gửi thảo luận'}
          </motion.button>
        </div>
      </form>

      {/* Comments list */}
      {loading ? (
        <p className="text-xs text-slate-400 animate-pulse">Đang tải thảo luận...</p>
      ) : comments.length > 0 ? (
        <div className="space-y-3">
          <AnimatePresence>
            {comments.map((c) => {
              const canDelete =
                c.author?._id === user?._id ||
                courseTeacherId === user?._id ||
                user?.role === 'admin';
              const isInstructor = c.author?.role === 'teacher' || c.author?.role === 'admin';

              return (
                <motion.div
                  key={c._id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className={`p-4 rounded-2xl border ${
                    isInstructor
                      ? 'bg-indigo-50/40 border-indigo-200/80'
                      : 'bg-slate-50/80 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={
                          c.author?.avatar ||
                          `https://api.dicebear.com/7.x/initials/svg?seed=${c.author?.fullName || 'U'}`
                        }
                        alt={c.author?.fullName}
                        className="w-8 h-8 rounded-full object-cover bg-slate-200"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-slate-900">
                            {c.author?.fullName || 'Người dùng'}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                              c.author?.role === 'teacher'
                                ? 'bg-amber-100 text-amber-800'
                                : c.author?.role === 'admin'
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {c.author?.role === 'teacher'
                              ? 'Giảng viên'
                              : c.author?.role === 'admin'
                              ? 'Admin'
                              : 'Sinh viên'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          {new Date(c.createdAt).toLocaleString('vi-VN')}
                        </p>
                      </div>
                    </div>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(c._id)}
                        title="Xóa bình luận"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <p className="mt-2.5 text-sm text-slate-700 leading-relaxed whitespace-pre-line pl-10">
                    {c.content}
                  </p>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      ) : (
        <p className="text-xs text-slate-500 italic text-center py-4">
          Chưa có bình luận nào cho bài học này. Hãy là người đầu tiên đặt câu hỏi!
        </p>
      )}
    </div>
  );
};

export default LessonDiscussion;
