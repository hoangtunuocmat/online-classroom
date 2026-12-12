import React from 'react';
import { motion } from 'framer-motion';
import { GraduationCap } from 'lucide-react';

const LoadingSpinner = ({ text = 'Đang tải dữ liệu...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-10 space-y-4">
      <div className="relative w-16 h-16 flex items-center justify-center">
        {/* Outer orbital ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.6, ease: 'linear' }}
          className="absolute inset-0 rounded-full border-[3px] border-indigo-100 border-t-indigo-600 border-r-purple-500"
        />
        {/* Inner counter-rotating ring */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ repeat: Infinity, duration: 2.2, ease: 'linear' }}
          className="absolute inset-2 rounded-full border-2 border-indigo-50 border-b-cyan-500"
        />
        {/* Pulsing center icon */}
        <motion.div
          animate={{ scale: [0.92, 1.08, 0.92] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-sm"
        >
          <GraduationCap className="w-4 h-4" />
        </motion.div>
      </div>
      <motion.p
        animate={{ opacity: [0.55, 1, 0.55] }}
        transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
        className="text-slate-500 text-sm font-semibold tracking-tight"
      >
        {text}
      </motion.p>
    </div>
  );
};

export default LoadingSpinner;
