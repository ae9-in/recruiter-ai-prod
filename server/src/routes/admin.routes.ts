import { Router } from 'express';
import {
  listUsers,
  updateUser,
  deactivateUser,
  getAuditLogs,
  listDepartments,
  createDepartment,
  updateDepartment,
  getAIConfig,
  updateAIConfig,
} from '../controllers/admin.controller';
import { requireAuth, requireRoles } from '../middleware/auth.middleware';

const router = Router();

// User management (Admin only)
router.get('/users', requireAuth, requireRoles(['admin']), listUsers);
router.patch('/users/:id', requireAuth, requireRoles(['admin']), updateUser);
router.delete('/users/:id', requireAuth, requireRoles(['admin']), deactivateUser);

// Audit trails (Admin only)
router.get('/audit-logs', requireAuth, requireRoles(['admin']), getAuditLogs);

// Departments CRUD (Read public/authenticated, write Admin only)
router.get('/departments', requireAuth, listDepartments);
router.post('/departments', requireAuth, requireRoles(['admin']), createDepartment);
router.patch('/departments/:id', requireAuth, requireRoles(['admin']), updateDepartment);

// AI Weights configurations
router.get('/ai-config', requireAuth, getAIConfig);
router.patch('/ai-config', requireAuth, requireRoles(['admin']), updateAIConfig);

export default router;
