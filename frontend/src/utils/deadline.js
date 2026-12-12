/**
 * Compute deadline countdown badge styling for an assignment.
 */
export const getDeadlineBadge = (dueDate, isSubmitted = false) => {
  if (!dueDate) return { label: 'Không giới hạn', className: 'bg-slate-100 text-slate-600', isOverdue: false };

  const diffMs = new Date(dueDate).getTime() - Date.now();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffMs < 0) {
    return {
      label: isSubmitted ? 'Đã qua hạn' : 'Quá hạn nộp',
      className: isSubmitted ? 'bg-slate-100 text-slate-600' : 'bg-rose-100 text-rose-700',
      isOverdue: true,
    };
  }

  if (diffDays <= 2) {
    return {
      label: diffDays <= 0 ? 'Hết hạn hôm nay' : `Còn ${diffDays} ngày`,
      className: 'bg-amber-100 text-amber-800',
      isOverdue: false,
    };
  }

  return {
    label: `Còn ${diffDays} ngày`,
    className: 'bg-indigo-50 text-indigo-700',
    isOverdue: false,
  };
};
