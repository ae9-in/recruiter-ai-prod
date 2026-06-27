import { Request } from 'express';
import { AuditLog } from '../models/AuditLog.model';
import { AuthenticatedRequest } from './auth.middleware';

export const AUDIT_EVENTS = {
  USER_LOGIN: 'USER_LOGIN',
  USER_LOGOUT: 'USER_LOGOUT',
  USER_LOGIN_FAILED: 'USER_LOGIN_FAILED',
  USER_ACCOUNT_LOCKED: 'USER_ACCOUNT_LOCKED',
  PASSWORD_CHANGED: 'PASSWORD_CHANGED',
  MFA_ENABLED: 'MFA_ENABLED',
  CANDIDATE_CREATED: 'CANDIDATE_CREATED',
  CANDIDATE_UPDATED: 'CANDIDATE_UPDATED',
  RESUME_UPLOADED: 'RESUME_UPLOADED',
  INTERVIEW_CREATED: 'INTERVIEW_CREATED',
  INTERVIEW_STARTED: 'INTERVIEW_STARTED',
  INTERVIEW_COMPLETED: 'INTERVIEW_COMPLETED',
  INTERVIEW_CANCELLED: 'INTERVIEW_CANCELLED',
  INVITATION_SENT: 'INVITATION_SENT',
  RECORDING_ACCESSED: 'RECORDING_ACCESSED',
  REPORT_DOWNLOADED: 'REPORT_DOWNLOADED',
  ADMIN_USER_CREATED: 'ADMIN_USER_CREATED',
  ADMIN_USER_DEACTIVATED: 'ADMIN_USER_DEACTIVATED',
  QUESTION_CREATED: 'QUESTION_CREATED',
  QUESTION_DELETED: 'QUESTION_DELETED',
  PROCTORING_FLAG_TRIGGERED: 'PROCTORING_FLAG_TRIGGERED',
  TAB_SWITCH_DETECTED: 'TAB_SWITCH_DETECTED',
  AI_EVALUATION_TRIGGERED: 'AI_EVALUATION_TRIGGERED',
  DECISION_RECORDED: 'DECISION_RECORDED',
};

interface AuditEventParams {
  actor?: string;
  actorRole?: string;
  action: string;
  resource: string;
  resourceId?: string;
  metadata?: Record<string, any>;
}

/**
 * Utility to write append-only logs for business operations and security events.
 */
export const logAuditEvent = async (
  req: Request | AuthenticatedRequest | null,
  params: AuditEventParams
): Promise<void> => {
  try {
    const ipAddress = req?.ip || '127.0.0.1';
    const userAgent = req?.headers['user-agent'] || 'system';

    const actor = params.actor || (req as AuthenticatedRequest)?.user?.id || null;
    const actorRole = params.actorRole || (req as AuthenticatedRequest)?.user?.role || 'system';

    await AuditLog.create({
      actor,
      actorRole,
      action: params.action,
      resource: params.resource,
      resourceId: params.resourceId || null,
      metadata: params.metadata || {},
      ipAddress,
      userAgent,
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('⚠️ Audit Log failed to write:', error);
  }
};
