import { Router } from 'express';
import {
  createJob,
  listJobs,
  getJobById,
  updateJob,
  deleteJob,
  getJobCandidates,
} from '../controllers/job.controller';
import { requireAuth, requireRoles } from '../middleware/auth.middleware';

const router = Router();

// Recruiter/Admin Job endpoints
router.post('/', requireAuth, createJob);
router.get('/', requireAuth, listJobs);
router.get('/:id', requireAuth, getJobById);
router.patch('/:id', requireAuth, updateJob);
router.delete('/:id', requireAuth, requireRoles(['admin']), deleteJob);

// Assigned Candidates query
router.get('/:id/candidates', requireAuth, getJobCandidates);

export default router;
