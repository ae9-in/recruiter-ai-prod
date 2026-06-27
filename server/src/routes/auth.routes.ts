import { Router } from 'express';
import {
  register,
  login,
  logout,
  refresh,
  mfaSetup,
  mfaVerify,
  getMe,
  updateMe,
} from '../controllers/auth.controller';
import { requireAuth, requireRoles } from '../middleware/auth.middleware';
import { authRateLimiter } from '../middleware/rateLimiter';

const router = Router();

// Public auth endpoints
router.post('/login', authRateLimiter, login);
router.post('/logout', logout);
router.post('/refresh', refresh);

// Protected profile endpoints
router.get('/me', requireAuth, getMe);
router.patch('/me', requireAuth, updateMe);

// MFA endpoints
router.post('/mfa/setup', requireAuth, mfaSetup);
router.post('/mfa/verify', requireAuth, mfaVerify);

// Admin-only endpoints
router.post('/register', requireAuth, requireRoles(['admin']), register);

export default router;
