import express from 'express';
import {
  enrollCourse,
  getMyEnrollments,
  checkEnrollment,
  updateLessonProgress,
  getCourseStudents,
} from '../controllers/enrollmentController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('student'), enrollCourse);
router.get('/my-courses', authorize('student'), getMyEnrollments);
router.get('/check/:courseId', checkEnrollment);
router.post('/:courseId/toggle-lesson', authorize('student'), updateLessonProgress);
router.get('/course/:courseId/students', authorize('teacher', 'admin'), getCourseStudents);

export default router;
