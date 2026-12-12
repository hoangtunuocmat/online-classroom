import express from 'express';
import {
  submitAssignment,
  getMySubmission,
  getMyGradesOverview,
  getAssignmentSubmissions,
  gradeSubmission,
} from '../controllers/submissionController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('student'), upload.single('file'), submitAssignment);
router.get('/my-grades', authorize('student'), getMyGradesOverview);
router.get('/my/:assignmentId', authorize('student'), getMySubmission);
router.get('/assignment/:assignmentId', authorize('teacher', 'admin'), getAssignmentSubmissions);
router.put('/:id/grade', authorize('teacher', 'admin'), gradeSubmission);

export default router;
