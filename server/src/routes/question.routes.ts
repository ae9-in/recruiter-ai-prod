import { Router } from 'express';
import {
  createQuestion,
  listQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
  bulkImportQuestions,
} from '../controllers/question.controller';
import { requireAuth, requireRoles } from '../middleware/auth.middleware';

const router = Router();

// Question Bank CRUD endpoints
router.post('/', requireAuth, createQuestion);
router.get('/', requireAuth, listQuestions);
router.get('/:id', requireAuth, getQuestionById);
router.patch('/:id', requireAuth, updateQuestion);
router.delete('/:id', requireAuth, requireRoles(['admin']), deleteQuestion);

// Bulk CSV loader
router.post('/bulk-import', requireAuth, bulkImportQuestions);

export default router;
