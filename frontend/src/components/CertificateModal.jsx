import React from 'react';
import { motion } from 'framer-motion';
import { ModalBackdrop } from './MotionPrimitives';
import { Award, GraduationCap, Printer, X, ShieldCheck } from 'lucide-react';

const CertificateModal = ({ isOpen, onClose, studentName, courseTitle, teacherName, completedDate, courseId }) => {
  const certCode = `OCP-${(courseId || '2026').slice(-6).toUpperCase()}-100`;
  const formattedDate = completedDate
    ? new Date(completedDate).toLocaleDateString('vi-VN')
    : new Date().toLocaleDateString('vi-VN');

  const handlePrint = () => {
    window.print();
  };

  return (
    <ModalBackdrop isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-3xl">
      <div className="p-5 sm:p-8 space-y-5 bg-slate-50">
        {/* Top Controls (hidden when printing) */}
        <div className="flex items-center justify-between no-print">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <span className="text-sm font-extrabold text-slate-800">
              Chứng nhận Hoàn thành Khóa học
            </span>
          </div>
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              In / Lưu PDF Chứng nhận
            </motion.button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Certificate Card */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35 }}
          className="print-certificate relative bg-white rounded-3xl p-8 sm:p-12 border-[6px] border-double border-amber-400 shadow-xl overflow-hidden text-center space-y-6"
        >
          {/* Decorative Corner Accents */}
          <div className="absolute -top-16 -left-16 w-40 h-40 rounded-full bg-indigo-500/10 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-16 -right-16 w-40 h-40 rounded-full bg-amber-500/15 blur-2xl pointer-events-none" />

          {/* Header */}
          <div className="relative z-10 flex flex-col items-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <GraduationCap className="w-8 h-8" />
            </div>
            <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-indigo-600">
              Online Classroom Pro • MERN Academy
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              CHỨNG NHẬN HOÀN THÀNH KHÓA HỌC
            </h2>
            <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400 font-semibold">
              Certificate of Completion
            </p>
          </div>

          {/* Body */}
          <div className="relative z-10 space-y-3 py-4 border-y border-slate-100">
            <p className="text-sm text-slate-500 italic">Trân trọng chứng nhận học viên</p>
            <h3 className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-indigo-700 via-primary-600 to-purple-700 bg-clip-text text-transparent">
              {studentName || 'Sinh viên'}
            </h3>
            <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
              Đã hoàn thành xuất sắc <strong className="text-emerald-600">100%</strong> nội dung bài giảng và yêu cầu học tập của khóa học:
            </p>
            <p className="text-lg sm:text-xl font-extrabold text-slate-900 px-4">
              “{courseTitle}”
            </p>
          </div>

          {/* Footer Signatures & Golden Seal */}
          <div className="relative z-10 grid grid-cols-3 items-center pt-2 gap-4">
            <div className="text-left">
              <p className="text-[11px] text-slate-400 uppercase font-bold">Ngày cấp</p>
              <p className="text-xs font-extrabold text-slate-800 mt-1">{formattedDate}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Mã: {certCode}</p>
            </div>

            <div className="flex flex-col items-center">
              <motion.div
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
                className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 p-1 shadow-lg shadow-amber-500/30 flex items-center justify-center"
              >
                <div className="w-full h-full rounded-full border-2 border-dashed border-white/80 flex flex-col items-center justify-center text-white">
                  <ShieldCheck className="w-6 h-6" />
                  <span className="text-[8px] font-extrabold uppercase">Verified</span>
                </div>
              </motion.div>
            </div>

            <div className="text-right">
              <p className="text-[11px] text-slate-400 uppercase font-bold">Giảng viên phụ trách</p>
              <p className="text-xs font-extrabold text-indigo-700 mt-1">
                {teacherName || 'Giảng viên'}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">ClassroomPro LMS</p>
            </div>
          </div>
        </motion.div>
      </div>
    </ModalBackdrop>
  );
};

export default CertificateModal;
