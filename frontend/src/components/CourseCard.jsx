import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight, CheckCircle2 } from 'lucide-react';
import { TiltSpotlightCard } from './MotionPrimitives';

const CourseCard = ({ course, isEnrolled = false }) => {
  return (
    <TiltSpotlightCard className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 hover:border-indigo-300 transition-all duration-300 flex flex-col group h-full">
      {/* Thumbnail */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        <img
          src={course.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80'}
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute top-3 left-3 z-20">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/95 text-indigo-700 shadow-sm backdrop-blur-sm">
            {course.category?.name || 'Chung'}
          </span>
        </div>
        {isEnrolled && (
          <div className="absolute top-3 right-3 z-20">
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500 text-white shadow-sm flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Đã ghi danh
            </span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col relative z-20">
        <h3 className="font-bold text-lg text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 mb-2">
          {course.title}
        </h3>
        <p className="text-slate-600 text-sm line-clamp-2 mb-4 flex-1">
          {course.description}
        </p>

        {/* Teacher & Metadata */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <img
              src={course.teacher?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${course.teacher?.fullName || 'T'}`}
              alt={course.teacher?.fullName}
              className="w-6 h-6 rounded-full object-cover bg-slate-200 ring-2 ring-indigo-50"
            />
            <span className="font-semibold text-slate-700 truncate max-w-[120px]">
              {course.teacher?.fullName || 'Giảng viên'}
            </span>
          </div>

          <div className="flex items-center gap-1 font-medium">
            <BookOpen className="w-4 h-4 text-indigo-400" />
            <span>{course.lessons?.length || 0} bài học</span>
          </div>
        </div>

        {/* Button */}
        <div className="mt-4">
          <Link
            to={`/courses/${course._id}`}
            className={`w-full py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition-all duration-300 ${
              isEnrolled
                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white border border-indigo-100 hover:shadow-md hover:shadow-indigo-500/20'
            }`}
          >
            <span>{isEnrolled ? 'Vào học ngay' : 'Xem khóa học'}</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
          </Link>
        </div>
      </div>
    </TiltSpotlightCard>
  );
};

export default CourseCard;
