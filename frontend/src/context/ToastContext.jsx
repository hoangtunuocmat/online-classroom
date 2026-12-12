import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X, AlertTriangle } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const resolverRef = useRef(null);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (type, message, duration = 3500) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, message, duration }]);
      setTimeout(() => removeToast(id), duration);
    },
    [removeToast]
  );

  const toast = {
    success: (msg, dur) => pushToast('success', msg, dur),
    error: (msg, dur) => pushToast('error', msg, dur),
    info: (msg, dur) => pushToast('info', msg, dur),
  };

  const confirm = useCallback(
    ({
      title = 'Xác nhận thao tác',
      message = 'Bạn có chắc chắn muốn thực hiện thao tác này?',
      confirmText = 'Xác nhận',
      cancelText = 'Hủy bỏ',
      variant = 'danger',
    } = {}) => {
      return new Promise((resolve) => {
        resolverRef.current = resolve;
        setConfirmState({ title, message, confirmText, cancelText, variant });
      });
    },
    []
  );

  const handleConfirmChoice = (result) => {
    setConfirmState(null);
    if (resolverRef.current) {
      resolverRef.current(result);
      resolverRef.current = null;
    }
  };

  return (
    <ToastContext.Provider value={{ toast, confirm }}>
      {children}

      {/* Floating Animated Toast Stack */}
      <div className="fixed top-20 right-4 z-[70] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => {
            const styles =
              t.type === 'success'
                ? 'bg-white/95 border-emerald-200 text-emerald-900 shadow-emerald-500/15'
                : t.type === 'error'
                ? 'bg-white/95 border-rose-200 text-rose-900 shadow-rose-500/15'
                : 'bg-white/95 border-indigo-200 text-indigo-900 shadow-indigo-500/15';
            const barColor =
              t.type === 'success'
                ? 'bg-emerald-500'
                : t.type === 'error'
                ? 'bg-rose-500'
                : 'bg-indigo-500';
            const Icon =
              t.type === 'success'
                ? CheckCircle2
                : t.type === 'error'
                ? AlertCircle
                : Info;
            const iconColor =
              t.type === 'success'
                ? 'text-emerald-600'
                : t.type === 'error'
                ? 'text-rose-600'
                : 'text-indigo-600';

            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, x: 50, scale: 0.94 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 50, scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                className={`pointer-events-auto relative overflow-hidden rounded-2xl border backdrop-blur-md shadow-xl p-4 flex items-start gap-3 ${styles}`}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${iconColor}`} />
                <p className="text-xs font-bold leading-relaxed flex-1">{t.message}</p>
                <button
                  onClick={() => removeToast(t.id)}
                  className="text-slate-400 hover:text-slate-700 p-0.5 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
                <motion.div
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: t.duration / 1000, ease: 'linear' }}
                  style={{ transformOrigin: 'left' }}
                  className={`absolute bottom-0 left-0 right-0 h-0.5 ${barColor}`}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Animated Confirm Dialog */}
      <AnimatePresence>
        {confirmState && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => handleConfirmChoice(false)}
            className="fixed inset-0 z-[80] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ type: 'spring', stiffness: 340, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-100 space-y-5"
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                    confirmState.variant === 'danger'
                      ? 'bg-rose-50 text-rose-600'
                      : 'bg-indigo-50 text-indigo-600'
                  }`}
                >
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">{confirmState.title}</h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    {confirmState.message}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => handleConfirmChoice(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  {confirmState.cancelText}
                </button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => handleConfirmChoice(true)}
                  className={`px-5 py-2 rounded-xl text-xs font-bold text-white shadow-md transition-colors ${
                    confirmState.variant === 'danger'
                      ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20'
                      : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/20'
                  }`}
                >
                  {confirmState.confirmText}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
};
