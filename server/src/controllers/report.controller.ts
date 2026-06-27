import { Request, Response, NextFunction } from 'express';
import {
  getDashboardSummaryMetrics,
  generateExcelReportBuffer,
  generatePdfReportBuffer,
} from '../services/report.service';
import sendResponse from '../utils/responseHelper';
import { logAuditEvent, AUDIT_EVENTS } from '../middleware/auditLogger';

/**
 * Get dashboard KPI counters summary
 */
export const getDashboardSummary = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const summary = await getDashboardSummaryMetrics();
    return sendResponse(res, 200, true, summary, 'Dashboard summary metrics retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Export excel report download stream
 */
export const exportExcelReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const buffer = await generateExcelReportBuffer();
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=recruit_ai_analytics.xlsx');
    
    await logAuditEvent(req, {
      action: AUDIT_EVENTS.REPORT_DOWNLOADED,
      resource: 'Report',
      metadata: { format: 'excel' },
    });

    return res.status(200).send(buffer);
  } catch (error) {
    next(error);
  }
};

/**
 * Export PDF report download stream
 */
export const exportPdfReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const buffer = await generatePdfReportBuffer();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=recruit_ai_performance.pdf');

    await logAuditEvent(req, {
      action: AUDIT_EVENTS.REPORT_DOWNLOADED,
      resource: 'Report',
      metadata: { format: 'pdf' },
    });

    return res.status(200).send(buffer);
  } catch (error) {
    next(error);
  }
};
