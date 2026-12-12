import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import Comment from '../models/Comment.js';
import fs from 'fs';
import path from 'path';

// @desc    Get all published courses (with filters)
// @route   GET /api/courses
// @access  Public
export const getCourses = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    let query = { status: 'published' };

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const courses = await Course.find(query)
      .populate('teacher', 'fullName email avatar bio')
      .populate('category', 'name icon')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single course by ID
// @route   GET /api/courses/:id
// @access  Public / Authenticated
export const getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('teacher', 'fullName email avatar bio')
      .populate('category', 'name icon');

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy khóa học',
      });
    }

    // Check if current user is enrolled
    let isEnrolled = false;
    let enrollment = null;
    if (req.user) {
      enrollment = await Enrollment.findOne({
        course: course._id,
        student: req.user._id,
      });
      if (enrollment) {
        isEnrolled = true;
      }
    }

    const courseData = course.toObject();

    res.status(200).json({
      success: true,
      data: {
        ...courseData,
        isEnrolled,
        enrollment,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all courses for Admin (published & draft)
// @route   GET /api/courses/admin/all
// @access  Private/Admin
export const getAllCoursesAdmin = async (req, res, next) => {
  try {
    const { category, search, status } = req.query;
    const query = {};

    if (category) query.category = category;
    if (status && ['published', 'draft'].includes(status)) query.status = status;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const courses = await Course.find(query)
      .populate('teacher', 'fullName email avatar')
      .populate('category', 'name icon')
      .sort({ createdAt: -1 });

    const coursesWithCount = await Promise.all(
      courses.map(async (course) => {
        const studentCount = await Enrollment.countDocuments({ course: course._id });
        const assignmentCount = await Assignment.countDocuments({ course: course._id });
        return {
          ...course.toObject(),
          studentCount,
          assignmentCount,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: coursesWithCount.length,
      data: coursesWithCount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get courses created by current teacher
// @route   GET /api/courses/teacher/my-courses
// @access  Private/Teacher
export const getTeacherCourses = async (req, res, next) => {
  try {
    const courses = await Course.find({ teacher: req.user._id })
      .populate('category', 'name icon')
      .sort({ createdAt: -1 });

    // Fetch enrollment count for each course
    const coursesWithCount = await Promise.all(
      courses.map(async (course) => {
        const studentCount = await Enrollment.countDocuments({ course: course._id });
        const assignmentCount = await Assignment.countDocuments({ course: course._id });
        return {
          ...course.toObject(),
          studentCount,
          assignmentCount,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: coursesWithCount.length,
      data: coursesWithCount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create course
// @route   POST /api/courses
// @access  Private/Teacher
export const createCourse = async (req, res, next) => {
  try {
    const { title, description, category, thumbnail, status } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp tiêu đề, mô tả và danh mục khóa học',
      });
    }

    const course = await Course.create({
      title,
      description,
      category,
      thumbnail: thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80',
      status: status || 'published',
      teacher: req.user._id,
      lessons: [],
    });

    const populatedCourse = await Course.findById(course._id)
      .populate('category', 'name icon')
      .populate('teacher', 'fullName email avatar');

    res.status(201).json({
      success: true,
      message: 'Tạo khóa học thành công',
      data: populatedCourse,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private/Teacher
export const updateCourse = async (req, res, next) => {
  try {
    const { title, description, category, thumbnail, status } = req.body;

    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy khóa học',
      });
    }

    // Only creator teacher or admin can edit
    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền chỉnh sửa khóa học này',
      });
    }

    if (title) course.title = title;
    if (description) course.description = description;
    if (category) course.category = category;
    if (thumbnail !== undefined) course.thumbnail = thumbnail;
    if (status) course.status = status;

    const updatedCourse = await course.save();

    const populated = await Course.findById(updatedCourse._id)
      .populate('category', 'name icon')
      .populate('teacher', 'fullName email');

    res.status(200).json({
      success: true,
      message: 'Cập nhật khóa học thành công',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private/Teacher/Admin
export const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy khóa học',
      });
    }

    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xóa khóa học này',
      });
    }

    // Cascade delete enrollments, assignments, submissions, comments
    await Enrollment.deleteMany({ course: course._id });
    await Assignment.deleteMany({ course: course._id });
    await Submission.deleteMany({ course: course._id });
    await Comment.deleteMany({ course: course._id });
    await Course.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Đã xóa khóa học và tất cả dữ liệu liên quan thành công',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add lesson / material to course
// @route   POST /api/courses/:id/lessons
// @access  Private/Teacher
export const addLesson = async (req, res, next) => {
  try {
    const { title, type, content } = req.body;
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy khóa học',
      });
    }

    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thêm bài học vào khóa học này',
      });
    }

    let fileUrl = '';
    let fileName = '';

    if (req.file) {
      fileUrl = `/uploads/${req.file.filename}`;
      fileName = req.file.originalname;
    }

    const newLesson = {
      title,
      type: type || 'reading',
      content: content || '',
      fileUrl,
      fileName,
      order: course.lessons.length + 1,
    };

    course.lessons.push(newLesson);
    await course.save();

    res.status(201).json({
      success: true,
      message: 'Thêm bài học/tài liệu thành công',
      data: course.lessons[course.lessons.length - 1],
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update lesson inside course
// @route   PUT /api/courses/:courseId/lessons/:lessonId
// @access  Private/Teacher/Admin
export const updateLesson = async (req, res, next) => {
  try {
    const { courseId, lessonId } = req.params;
    const { title, type, content } = req.body;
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
        message: 'Không có quyền chỉnh sửa bài học này',
      });
    }

    const lesson = course.lessons.id(lessonId);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bài học',
      });
    }

    if (title) lesson.title = title;
    if (type) lesson.type = type;
    if (content !== undefined) lesson.content = content;
    if (req.file) {
      lesson.fileUrl = `/uploads/${req.file.filename}`;
      lesson.fileName = req.file.originalname;
    }

    await course.save();

    res.status(200).json({
      success: true,
      message: 'Cập nhật bài học thành công',
      data: course.lessons,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete lesson
// @route   DELETE /api/courses/:courseId/lessons/:lessonId
// @access  Private/Teacher
export const deleteLesson = async (req, res, next) => {
  try {
    const { courseId, lessonId } = req.params;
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
        message: 'Không có quyền xóa bài học này',
      });
    }

    course.lessons = course.lessons.filter(
      (l) => l._id.toString() !== lessonId
    );

    await course.save();

    res.status(200).json({
      success: true,
      message: 'Đã xóa bài học thành công',
      data: course.lessons,
    });
  } catch (error) {
    next(error);
  }
};
