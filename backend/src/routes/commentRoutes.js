import express from 'express';
import {
  getLessonComments,
  createComment,
  deleteComment,
} from '../controllers/commentController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/course/:courseId/lesson/:lessonId', getLessonComments);
router.post('/', createComment);
router.delete('/:id', deleteComment);

export default router;
