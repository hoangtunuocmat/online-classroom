import Enrollment from '../models/Enrollment.js';
import Course from '../models/Course.js';

// @desc    Enroll in a course
// @route   POST /api/enrollments
// @access  Private/Student
export const enrollCourse = async (req, res, next) => {
  try {
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp ID khóa học',
      });
    }

    const course = await Course.findById(courseId);
    if (!course || course.status !== 'published') {
      return res.status(404).json({
        success: false,
        message: 'Khóa học không tồn tại hoặc chưa được mở đăng ký',
      });
    }

    // Check if already enrolled
    const existing = await Enrollment.findOne({
      course: courseId,
      student: req.user._id,
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Bạn đã đăng ký khóa học này rồi',
      });
    }

    const enrollment = await Enrollment.create({
      course: courseId,
      student: req.user._id,
      completedLessons: [],
    });

    res.status(201).json({
      success: true,
      message: 'Ghi danh khóa học thành công',
      data: enrollment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all enrolled courses for logged-in student
// @route   GET /api/enrollments/my-courses
// @access  Private/Student
export const getMyEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate({
        path: 'course',
        populate: [
          { path: 'teacher', select: 'fullName email avatar' },
          { path: 'category', select: 'name icon' },
        ],
      })
      .sort({ enrolledAt: -1 });

    const formatted = enrollments.map((enr) => {
      const course = enr.course;
      const totalLessons = course?.lessons?.length || 0;
      const completedCount = enr.completedLessons?.length || 0;
      const progress = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

      return {
        _id: enr._id,
        course,
        completedLessons: enr.completedLessons,
        progress,
        enrolledAt: enr.enrolledAt,
      };
    });

    res.status(200).json({
      success: true,
      count: formatted.length,
      data: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check if user is enrolled in course
// @route   GET /api/enrollments/check/:courseId
// @access  Private
export const checkEnrollment = async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findOne({
      course: req.params.courseId,
      student: req.user._id,
    });

    res.status(200).json({
      success: true,
      isEnrolled: !!enrollment,
      data: enrollment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle lesson completion progress
// @route   POST /api/enrollments/:courseId/toggle-lesson
// @access  Private/Student
export const updateLessonProgress = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { lessonId } = req.body;

    const enrollment = await Enrollment.findOne({
      course: courseId,
      student: req.user._id,
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Bạn chưa ghi danh vào khóa học này',
      });
    }

    const index = enrollment.completedLessons.indexOf(lessonId);
    if (index > -1) {
      // Remove (uncheck)
      enrollment.completedLessons.splice(index, 1);
    } else {
      // Add (check)
      enrollment.completedLessons.push(lessonId);
    }

    await enrollment.save();

    res.status(200).json({
      success: true,
      message: 'Cập nhật tiến độ học tập thành công',
      data: enrollment.completedLessons,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get enrolled students in a course
// @route   GET /api/enrollments/course/:courseId/students
// @access  Private/Teacher/Admin
export const getCourseStudents = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy khóa học',
      });
    }

    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xem danh sách sinh viên lớp này',
      });
    }

    const enrollments = await Enrollment.find({ course: courseId })
      .populate('student', 'fullName email avatar isActive')
      .sort({ enrolledAt: -1 });

    const students = enrollments.map((enr) => ({
      _id: enr._id,
      student: enr.student,
      enrolledAt: enr.enrolledAt,
      completedLessonsCount: enr.completedLessons.length,
      totalLessons: course.lessons.length,
    }));

    res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    next(error);
  }
};
