import express from 'express';
import {
  getCourseAssignments,
  getAssignmentById,
  createAssignment,
  updateAssignment,
  deleteAssignment,
} from '../controllers/assignmentController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/course/:courseId', getCourseAssignments);
router.get('/:id', getAssignmentById);

router.post('/', authorize('teacher', 'admin'), upload.single('file'), createAssignment);
router.put('/:id', authorize('teacher', 'admin'), upload.single('file'), updateAssignment);
router.delete('/:id', authorize('teacher', 'admin'), deleteAssignment);

export default router;
