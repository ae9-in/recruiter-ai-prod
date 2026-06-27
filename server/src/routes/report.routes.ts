import { Router } from 'express';
import {
  getDashboardSummary,
  exportExcelReport,
  exportPdfReport,
} from '../controllers/report.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

// Analytics endpoints
router.get('/summary', requireAuth, getDashboardSummary);
router.post('/export/excel', requireAuth, exportExcelReport);
router.post('/export/pdf', requireAuth, exportPdfReport);

export default router;
