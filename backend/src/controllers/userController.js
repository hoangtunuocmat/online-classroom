import User from '../models/User.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';

// @desc    Get system-wide analytics stats (Admin)
// @route   GET /api/users/stats
// @access  Private/Admin
export const getSystemStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      activeUsers,
      studentsCount,
      teachersCount,
      adminsCount,
      publishedCourses,
      draftCourses,
      totalEnrollments,
      totalAssignments,
      totalSubmissions,
      gradedSubmissions,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'teacher' }),
      User.countDocuments({ role: 'admin' }),
      Course.countDocuments({ status: 'published' }),
      Course.countDocuments({ status: 'draft' }),
      Enrollment.countDocuments(),
      Assignment.countDocuments(),
      Submission.countDocuments(),
      Submission.countDocuments({ status: 'graded' }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          active: activeUsers,
          locked: totalUsers - activeUsers,
          students: studentsCount,
          teachers: teachersCount,
          admins: adminsCount,
        },
        courses: {
          published: publishedCourses,
          draft: draftCourses,
          total: publishedCourses + draftCourses,
        },
        learning: {
          enrollments: totalEnrollments,
          assignments: totalAssignments,
          submissions: totalSubmissions,
          gradedSubmissions,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (with filtering by role, search by name/email)
// @route   GET /api/users
// @access  Private/Admin
export const getAllUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    let query = {};

    if (role && ['student', 'teacher', 'admin'].includes(role)) {
      query.role = role;
    }

    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle lock/unlock user account
// @route   PATCH /api/users/:id/toggle-status
// @access  Private/Admin
export const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng',
      });
    }

    // Do not allow locking oneself
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Bạn không thể tự khóa tài khoản của chính mình',
      });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `Đã ${user.isActive ? 'mở khóa' : 'khóa'} tài khoản thành công`,
      data: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng',
      });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Bạn không thể tự xóa tài khoản của chính mình',
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Đã xóa người dùng thành công',
    });
  } catch (error) {
    next(error);
  }
};
