import { Router } from 'express';
import {
  registerCandidate,
  listCandidates,
  getCandidateById,
  updateCandidate,
  uploadResume,
  assignJob,
  verifyIdentity,
  deleteCandidate,
} from '../controllers/candidate.controller';
import { requireAuth, requireRoles } from '../middleware/auth.middleware';
import { uploadMiddleware } from '../middleware/upload.middleware';

const router = Router();

// Public candidate registration (e.g. self-registration via application page)
router.post('/register', registerCandidate);

// Authenticated recruiter/admin routes
router.get('/', requireAuth, listCandidates);
router.get('/:id', requireAuth, getCandidateById);
router.patch('/:id', requireAuth, updateCandidate);

// Uploads
router.post('/:id/resume', requireAuth, uploadMiddleware.single('resume'), uploadResume);
router.post('/:id/assign-job', requireAuth, assignJob);
router.post('/:id/verify-identity', uploadMiddleware.single('doc'), verifyIdentity);

// Admin-only deletions
router.delete('/:id', requireAuth, requireRoles(['admin']), deleteCandidate);

export default router;
