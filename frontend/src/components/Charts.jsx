import React from 'react';
import { motion } from 'framer-motion';

/**
 * Animated SVG Horizontal/Vertical Bar Chart with zero external chart dependencies.
 */
export const AnimatedBarChart = ({ title, subtitle, data = [] }) => {
  const maxVal = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-5">
      <div>
        <h3 className="text-base font-extrabold text-slate-900">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>

      {data.length > 0 ? (
        <div className="space-y-3.5">
          {data.map((item, idx) => {
            const pct = Math.round((item.value / maxVal) * 100);
            return (
              <div key={item.label + idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 truncate max-w-[70%]">
                    {item.label}
                  </span>
                  <span className="font-extrabold text-indigo-700">
                    {item.value} {item.unit || ''}
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(pct, item.value > 0 ? 6 : 0)}%` }}
                    transition={{
                      duration: 0.8,
                      delay: idx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`h-full rounded-full ${
                      item.color || 'bg-gradient-to-r from-indigo-600 to-purple-500'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-slate-400 italic py-4 text-center">Chưa có dữ liệu biểu đồ</p>
      )}
    </div>
  );
};

/**
 * Animated SVG Donut Chart for categorical distribution.
 */
export const AnimatedDonutChart = ({ title, subtitle, segments = [], centerLabel = '' }) => {
  const total = segments.reduce((acc, s) => acc + (s.value || 0), 0);
  const size = 148;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-5">
      <div>
        <h3 className="text-base font-extrabold text-slate-900">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="-rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#f1f5f9"
              strokeWidth={strokeWidth}
            />
            {total > 0 &&
              segments
                .filter((seg) => seg.value > 0)
                .map((seg, i) => {
                  const segLength = (seg.value / total) * circumference;
                  const dashArray = `${segLength} ${circumference - segLength}`;
                  const dashOffset = -cumulativeOffset;
                  cumulativeOffset += segLength;

                  return (
                    <motion.circle
                      key={seg.label}
                      cx={size / 2}
                      cy={size / 2}
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={strokeWidth}
                      strokeDasharray={dashArray}
                      initial={{ opacity: 0, strokeDashoffset: dashOffset + 40 }}
                      animate={{ opacity: 1, strokeDashoffset: dashOffset }}
                      transition={{ duration: 0.75, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                    />
                  );
                })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xl font-extrabold text-slate-900">{total}</span>
            {centerLabel && (
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                {centerLabel}
              </span>
            )}
          </div>
        </div>

        <div className="flex-1 w-full space-y-2.5">
          {segments.map((seg) => {
            const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
            return (
              <div key={seg.label} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="font-semibold text-slate-700">{seg.label}</span>
                </div>
                <span className="font-extrabold text-slate-900">
                  {seg.value} <span className="text-slate-400 font-medium">({pct}%)</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
