import { Router } from 'express';
import {
  listMyNotifications,
  markAsRead,
  markAllRead,
  listNotificationHistory,
} from '../controllers/notification.controller';
import { requireAuth, requireRoles } from '../middleware/auth.middleware';

const router = Router();

// Recruiter notifications
router.get('/', requireAuth, listMyNotifications);
router.patch('/read-all', requireAuth, markAllRead);
router.patch('/:id/read', requireAuth, markAsRead);

// System notifications log history (Admin only)
router.get('/history', requireAuth, requireRoles(['admin']), listNotificationHistory);

export default router;
