import Assignment from '../models/Assignment.js';
import Course from '../models/Course.js';
import Submission from '../models/Submission.js';

// @desc    Get assignments for a course
// @route   GET /api/assignments/course/:courseId
// @access  Private
export const getCourseAssignments = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy khóa học',
      });
    }

    const assignments = await Assignment.find({ course: courseId }).sort({ dueDate: 1 });

    // If student, attach submission status
    let data = assignments;
    if (req.user.role === 'student') {
      const studentSubmissions = await Submission.find({
        course: courseId,
        student: req.user._id,
      });

      const submissionMap = new Map();
      studentSubmissions.forEach((sub) => {
        submissionMap.set(sub.assignment.toString(), sub);
      });

      data = assignments.map((assign) => ({
        ...assign.toObject(),
        mySubmission: submissionMap.get(assign._id.toString()) || null,
      }));
    } else {
      // If teacher, attach count of submissions
      data = await Promise.all(
        assignments.map(async (assign) => {
          const submissionCount = await Submission.countDocuments({ assignment: assign._id });
          const gradedCount = await Submission.countDocuments({
            assignment: assign._id,
            status: 'graded',
          });
          return {
            ...assign.toObject(),
            submissionCount,
            gradedCount,
          };
        })
      );
    }

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get assignment by ID
// @route   GET /api/assignments/:id
// @access  Private
export const getAssignmentById = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id).populate('course', 'title teacher');

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bài tập',
      });
    }

    let mySubmission = null;
    if (req.user.role === 'student') {
      mySubmission = await Submission.findOne({
        assignment: assignment._id,
        student: req.user._id,
      });
    }

    res.status(200).json({
      success: true,
      data: {
        ...assignment.toObject(),
        mySubmission,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create assignment
// @route   POST /api/assignments
// @access  Private/Teacher
export const createAssignment = async (req, res, next) => {
  try {
    const { courseId, title, instructions, dueDate, maxScore } = req.body;

    if (!courseId || !title || !instructions || !dueDate) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng điền đầy đủ tiêu đề, hướng dẫn và hạn nộp',
      });
    }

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
        message: 'Bạn không có quyền giao bài tập cho khóa học này',
      });
    }

    let fileAttachment = '';
    let fileName = '';
    if (req.file) {
      fileAttachment = `/uploads/${req.file.filename}`;
      fileName = req.file.originalname;
    }

    const assignment = await Assignment.create({
      course: courseId,
      title,
      instructions,
      dueDate: new Date(dueDate),
      maxScore: Number(maxScore) || 100,
      fileAttachment,
      fileName,
    });

    res.status(201).json({
      success: true,
      message: 'Tạo bài tập thành công',
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update assignment
// @route   PUT /api/assignments/:id
// @access  Private/Teacher
export const updateAssignment = async (req, res, next) => {
  try {
    const { title, instructions, dueDate, maxScore } = req.body;

    const assignment = await Assignment.findById(req.params.id).populate('course');
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bài tập',
      });
    }

    if (
      assignment.course.teacher.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền chỉnh sửa bài tập này',
      });
    }

    if (title) assignment.title = title;
    if (instructions) assignment.instructions = instructions;
    if (dueDate) assignment.dueDate = new Date(dueDate);
    if (maxScore) assignment.maxScore = Number(maxScore);

    if (req.file) {
      assignment.fileAttachment = `/uploads/${req.file.filename}`;
      assignment.fileName = req.file.originalname;
    }

    await assignment.save();

    res.status(200).json({
      success: true,
      message: 'Cập nhật bài tập thành công',
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete assignment
// @route   DELETE /api/assignments/:id
// @access  Private/Teacher
export const deleteAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id).populate('course');
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bài tập',
      });
    }

    if (
      assignment.course.teacher.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xóa bài tập này',
      });
    }

    await Submission.deleteMany({ assignment: assignment._id });
    await Assignment.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Đã xóa bài tập và các bài nộp thành công',
    });
  } catch (error) {
    next(error);
  }
};
