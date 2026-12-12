import React from 'react';
import { GraduationCap } from 'lucide-react';
import { motion } from 'framer-motion';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200/80 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <motion.div
              whileHover={{ rotate: 12, scale: 1.08 }}
              className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-sm"
            >
              <GraduationCap className="w-5 h-5" />
            </motion.div>
            <span className="font-bold text-slate-800">Online Classroom Pro</span>
            <span className="text-xs text-slate-400">| Đồ án MERN Stack</span>
          </div>

          <p className="text-xs text-slate-500 text-center flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Xây dựng với MongoDB, Express, React, Node.js
          </p>

          <div className="text-xs text-slate-400">
            © {new Date().getFullYear()} All Rights Reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
