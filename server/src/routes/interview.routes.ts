import { Router } from 'express';
import {
  scheduleInterview,
  listInterviews,
  getInterviewById,
  cancelInterview,
  joinInterviewRoom,
  startRound,
  submitResponse,
  completeRound,
  addRecruiterDecision,
  getProctorFlags,
} from '../controllers/interview.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

// Recruiter actions
router.post('/', requireAuth, scheduleInterview);
router.get('/', requireAuth, listInterviews);
router.get('/:id', requireAuth, getInterviewById);
router.post('/:id/cancel', requireAuth, cancelInterview);
router.patch('/:id/feedback', requireAuth, addRecruiterDecision);
router.get('/:id/proctoring-flags', requireAuth, getProctorFlags);

// Candidate token-based routes
router.post('/join/:token', joinInterviewRoom);
router.post('/:id/start-round', startRound);
router.post('/:id/submit-response', submitResponse);
router.post('/:id/complete-round', completeRound);

export default router;
