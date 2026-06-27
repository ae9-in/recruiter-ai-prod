import { Router } from 'express';
import {
  triggerAIInterviewEvaluation,
  getInterviewEvaluation,
  getInterviewRoundEvaluations,
} from '../controllers/evaluation.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

// Evaluation operations
router.post('/:interviewId/trigger', requireAuth, triggerAIInterviewEvaluation);
router.get('/:interviewId', requireAuth, getInterviewEvaluation);
router.get('/:interviewId/rounds', requireAuth, getInterviewRoundEvaluations);

export default router;
