import { Router } from 'express';
import {
  createTemplate,
  listTemplates,
  getTemplateById,
  updateTemplate,
  deleteTemplate,
  duplicateTemplate,
} from '../controllers/template.controller';
import { requireAuth, requireRoles } from '../middleware/auth.middleware';

const router = Router();

// Template configurations CRUD
router.post('/', requireAuth, createTemplate);
router.get('/', requireAuth, listTemplates);
router.get('/:id', requireAuth, getTemplateById);
router.patch('/:id', requireAuth, updateTemplate);
router.delete('/:id', requireAuth, requireRoles(['admin']), deleteTemplate);

// Duplicate clone route
router.post('/:id/duplicate', requireAuth, duplicateTemplate);

export default router;
