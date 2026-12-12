import Comment from '../models/Comment.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';

// Helper to verify user can participate in a course's lesson discussion
const canAccessCourseDiscussion = async (courseId, user) => {
  const course = await Course.findById(courseId);
  if (!course) return { allowed: false, status: 404, message: 'Không tìm thấy khóa học' };

  if (user.role === 'admin' || course.teacher.toString() === user._id.toString()) {
    return { allowed: true, course };
  }

  const enrollment = await Enrollment.findOne({ course: courseId, student: user._id });
  if (!enrollment) {
    return {
      allowed: false,
      status: 403,
      message: 'Bạn cần ghi danh khóa học để tham gia thảo luận bài học',
    };
  }

  return { allowed: true, course };
};

// @desc    Get comments for a specific lesson
// @route   GET /api/comments/course/:courseId/lesson/:lessonId
// @access  Private (Enrolled Student / Course Teacher / Admin)
export const getLessonComments = async (req, res, next) => {
  try {
    const { courseId, lessonId } = req.params;
    const access = await canAccessCourseDiscussion(courseId, req.user);
    if (!access.allowed) {
      return res.status(access.status).json({ success: false, message: access.message });
    }

    const comments = await Comment.find({ course: courseId, lessonId })
      .populate('author', 'fullName avatar role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a comment on a lesson
// @route   POST /api/comments
// @access  Private (Enrolled Student / Course Teacher / Admin)
export const createComment = async (req, res, next) => {
  try {
    const { courseId, lessonId, content } = req.body;

    if (!courseId || !lessonId || !content?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ nội dung thảo luận',
      });
    }

    const access = await canAccessCourseDiscussion(courseId, req.user);
    if (!access.allowed) {
      return res.status(access.status).json({ success: false, message: access.message });
    }

    const comment = await Comment.create({
      course: courseId,
      lessonId,
      author: req.user._id,
      content: content.trim(),
    });

    const populated = await Comment.findById(comment._id).populate(
      'author',
      'fullName avatar role'
    );

    res.status(201).json({
      success: true,
      message: 'Đã gửi bình luận thành công',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private (Author / Course Teacher / Admin)
export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id).populate('course', 'teacher');
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bình luận',
      });
    }

    const isAuthor = comment.author.toString() === req.user._id.toString();
    const isCourseTeacher = comment.course?.teacher?.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isCourseTeacher && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xóa bình luận này',
      });
    }

    await Comment.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Đã xóa bình luận',
    });
  } catch (error) {
    next(error);
  }
};
