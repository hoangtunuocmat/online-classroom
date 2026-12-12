import Submission from '../models/Submission.js';
import Assignment from '../models/Assignment.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';

// @desc    Submit an assignment (file or text)
// @route   POST /api/submissions
// @access  Private/Student
export const submitAssignment = async (req, res, next) => {
  try {
    const { assignmentId, textSubmission } = req.body;

    if (!assignmentId) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp ID bài tập',
      });
    }

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bài tập',
      });
    }

    let fileUrl = '';
    let fileName = '';
    if (req.file) {
      fileUrl = `/uploads/${req.file.filename}`;
      fileName = req.file.originalname;
    }

    if (!textSubmission && !fileUrl) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập nội dung bài nộp hoặc tải lên tệp tin',
      });
    }

    // Check if already submitted
    let submission = await Submission.findOne({
      assignment: assignmentId,
      student: req.user._id,
    });

    if (submission) {
      // Update submission (allow resubmitting before or after)
      if (textSubmission !== undefined) {
        submission.textSubmission = textSubmission;
      }
      if (fileUrl) {
        submission.fileUrl = fileUrl;
        submission.fileName = fileName;
      }
      submission.submittedAt = Date.now();
      submission.status = 'submitted'; // Reset status if re-submitted
      await submission.save();

      return res.status(200).json({
        success: true,
        message: 'Cập nhật bài nộp thành công',
        data: submission,
      });
    }

    submission = await Submission.create({
      assignment: assignmentId,
      course: assignment.course,
      student: req.user._id,
      textSubmission: textSubmission || '',
      fileUrl,
      fileName,
      status: 'submitted',
    });

    res.status(201).json({
      success: true,
      message: 'Nộp bài tập thành công',
      data: submission,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student's own submission for an assignment
// @route   GET /api/submissions/my/:assignmentId
// @access  Private/Student
export const getMySubmission = async (req, res, next) => {
  try {
    const submission = await Submission.findOne({
      assignment: req.params.assignmentId,
      student: req.user._id,
    }).populate('assignment', 'title maxScore dueDate');

    res.status(200).json({
      success: true,
      data: submission,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all submissions for an assignment (Teacher)
// @route   GET /api/submissions/assignment/:assignmentId
// @access  Private/Teacher
export const getAssignmentSubmissions = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.assignmentId).populate('course');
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
        message: 'Bạn không có quyền xem bài nộp của lớp này',
      });
    }

    const submissions = await Submission.find({ assignment: assignment._id })
      .populate('student', 'fullName email avatar')
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      data: submissions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Grade submission
// @route   PUT /api/submissions/:id/grade
// @access  Private/Teacher
export const gradeSubmission = async (req, res, next) => {
  try {
    const { score, feedback } = req.body;

    const submission = await Submission.findById(req.params.id)
      .populate({
        path: 'assignment',
        populate: { path: 'course' },
      });

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bài nộp',
      });
    }

    const teacherId = submission.assignment?.course?.teacher?.toString();
    if (teacherId !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền chấm bài nộp này',
      });
    }

    if (score === undefined || score < 0 || score > submission.assignment.maxScore) {
      return res.status(400).json({
        success: false,
        message: `Điểm số phải từ 0 đến ${submission.assignment.maxScore}`,
      });
    }

    submission.score = Number(score);
    submission.feedback = feedback || '';
    submission.status = 'graded';

    await submission.save();

    res.status(200).json({
      success: true,
      message: 'Chấm điểm bài nộp thành công',
      data: submission,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student's grade & assignment overview across all enrolled courses
// @route   GET /api/submissions/my-grades
// @access  Private/Student
export const getMyGradesOverview = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id }).populate('course', 'title');
    const courseIds = enrollments.map((e) => e.course?._id).filter(Boolean);

    const assignments = await Assignment.find({ course: { $in: courseIds } })
      .populate('course', 'title')
      .sort({ dueDate: 1 });

    const submissions = await Submission.find({
      student: req.user._id,
      course: { $in: courseIds },
    });

    const subMap = new Map();
    submissions.forEach((s) => subMap.set(s.assignment.toString(), s));

    const items = assignments.map((assign) => ({
      ...assign.toObject(),
      mySubmission: subMap.get(assign._id.toString()) || null,
    }));

    const gradedItems = items.filter((i) => i.mySubmission?.status === 'graded');
    const totalScore = gradedItems.reduce((acc, i) => acc + (i.mySubmission.score || 0), 0);
    const totalMax = gradedItems.reduce((acc, i) => acc + (i.maxScore || 100), 0);
    const averagePercent = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0;

    res.status(200).json({
      success: true,
      data: {
        items,
        summary: {
          totalAssignments: items.length,
          submittedCount: items.filter((i) => i.mySubmission).length,
          gradedCount: gradedItems.length,
          averagePercent,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
