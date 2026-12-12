import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axiosClient from '../../api/axiosClient';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import {
  StaggerContainer,
  StaggerItem,
  TiltSpotlightCard,
  ModalBackdrop,
} from '../../components/MotionPrimitives';
import {
  FolderTree,
  PlusCircle,
  Edit3,
  Trash2,
  CheckCircle2,
  AlertCircle,
  BookOpen,
} from 'lucide-react';

const ManageCategories = () => {
  const { toast, confirm } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const fetchCategories = async () => {
    try {
      const res = await axiosClient.get('/categories');
      if (res.success) {
        setCategories(res.data);
      }
    } catch (err) {
      console.error('Error fetching categories:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreateModal = () => {
    setEditingCategory(null);
    setName('');
    setDescription('');
    setShowModal(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setName(cat.name);
    setDescription(cat.description || '');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    setMessage({ text: '', type: '' });

    try {
      if (editingCategory) {
        const res = await axiosClient.put(`/categories/${editingCategory._id}`, {
          name: name.trim(),
          description: description.trim(),
        });
        if (res.success) {
          setCategories((prev) =>
            prev.map((c) => (c._id === editingCategory._id ? res.data : c))
          );
          setMessage({ text: 'Cập nhật danh mục thành công!', type: 'success' });
        }
      } else {
        const res = await axiosClient.post('/categories', {
          name: name.trim(),
          description: description.trim(),
        });
        if (res.success) {
          setCategories((prev) => [...prev, res.data]);
          setMessage({ text: 'Tạo danh mục mới thành công!', type: 'success' });
        }
      }
      setShowModal(false);
    } catch (err) {
      setMessage({ text: err.message || 'Thao tác danh mục thất bại', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (catId) => {
    const ok = await confirm({
      title: 'Xóa danh mục khóa học',
      message: 'Bạn có chắc chắn muốn xóa danh mục này?',
      confirmText: 'Xóa danh mục',
    });
    if (!ok) return;

    try {
      const res = await axiosClient.delete(`/categories/${catId}`);
      if (res.success) {
        setCategories((prev) => prev.filter((c) => c._id !== catId));
        toast.success('Đã xóa danh mục thành công');
      }
    } catch (err) {
      toast.error(err.message || 'Xóa danh mục thất bại');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <LoadingSpinner text="Đang tải danh mục khóa học..." />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <FolderTree className="w-8 h-8 text-indigo-600" />
            Quản lý Danh mục Khóa học
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Thiết lập các nhóm chuyên ngành đào tạo trên toàn hệ thống
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 flex items-center gap-2 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Thêm danh mục mới
        </motion.button>
      </motion.div>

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

      {/* Categories Grid */}
      <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => (
          <StaggerItem key={cat._id}>
            <TiltSpotlightCard className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 hover:border-indigo-300 hover:shadow-lg transition-all flex flex-col justify-between h-full">
              <div className="relative z-20">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(cat)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      title="Chỉnh sửa"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(cat._id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Xóa danh mục"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="font-extrabold text-base text-slate-900 mb-2">{cat.name}</h3>
                <p className="text-slate-600 text-xs leading-relaxed line-clamp-3">
                  {cat.description || 'Chưa có mô tả cho danh mục này.'}
                </p>
              </div>

              <div className="relative z-20 mt-5 pt-4 border-t border-slate-100 text-[11px] text-slate-400">
                Tạo ngày: {new Date(cat.createdAt).toLocaleDateString('vi-VN')}
              </div>
            </TiltSpotlightCard>
          </StaggerItem>
        ))}
      </StaggerContainer>

      {/* Modal: Add/Edit Category */}
      <ModalBackdrop
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        maxWidthClass="max-w-md"
      >
        <div className="p-6 sm:p-8 space-y-5">
          <h3 className="text-xl font-extrabold text-slate-900">
            {editingCategory ? 'Chỉnh sửa Danh mục' : 'Thêm Danh mục mới'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tên danh mục *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ví dụ: Khoa học Dữ liệu & AI"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mô tả danh mục
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mô tả phạm vi các khóa học thuộc danh mục này..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              ></textarea>
            </div>

            <div className="pt-4 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all disabled:opacity-50"
              >
                {submitting ? 'Đang lưu...' : editingCategory ? 'Lưu thay đổi' : 'Tạo danh mục'}
              </button>
            </div>
          </form>
        </div>
      </ModalBackdrop>
    </div>
  );
};

export default ManageCategories;
