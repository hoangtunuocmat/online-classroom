import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import {
  getCourses,
  getAllCoursesAdmin,
  getCourseById,
  getTeacherCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  addLesson,
  updateLesson,
  deleteLesson,
} from '../controllers/courseController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

// Optional protect middleware for getting course details
const optionalAuth = async (req, res, next) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key');
      req.user = await User.findById(decoded.id).select('-password');
    } catch (err) {
      // Ignore token verification errors for public route
    }
  }
  next();
};

router.get('/', getCourses);
router.get('/admin/all', protect, authorize('admin'), getAllCoursesAdmin);
router.get('/teacher/my-courses', protect, authorize('teacher', 'admin'), getTeacherCourses);
router.get('/:id', optionalAuth, getCourseById);

router.post('/', protect, authorize('teacher', 'admin'), createCourse);
router.put('/:id', protect, authorize('teacher', 'admin'), updateCourse);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteCourse);

// Lessons / materials inside course
router.post(
  '/:id/lessons',
  protect,
  authorize('teacher', 'admin'),
  upload.single('file'),
  addLesson
);
router.put(
  '/:courseId/lessons/:lessonId',
  protect,
  authorize('teacher', 'admin'),
  upload.single('file'),
  updateLesson
);
router.delete(
  '/:courseId/lessons/:lessonId',
  protect,
  authorize('teacher', 'admin'),
  deleteLesson
);

export default router;
