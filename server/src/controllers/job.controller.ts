import { Request, Response, NextFunction } from 'express';
import { Job } from '../models/Job.model';
import { Candidate } from '../models/Candidate.model';
import { jobCreateSchema } from '../utils/validators';
import { logAuditEvent, AUDIT_EVENTS } from '../middleware/auditLogger';
import sendResponse from '../utils/responseHelper';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

/**
 * Create a new job opening
 */
export const createJob = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const validatedBody = jobCreateSchema.parse(req.body);
    const createdBy = req.user?.id;

    const newJob = await Job.create({
      ...validatedBody,
      createdBy,
    });

    await logAuditEvent(req, {
      action: 'JOB_CREATED',
      resource: 'Job',
      resourceId: newJob._id.toString(),
      metadata: { title: newJob.title },
    });

    return sendResponse(res, 201, true, newJob, 'Job opening created successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * List all job openings with filter support
 */
export const listJobs = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { department, status, experienceLevel } = req.query;

    const query: any = { isActive: true };
    if (department) query.department = department;
    if (status) query.status = status;
    if (experienceLevel) query.experienceLevel = experienceLevel;

    const jobs = await Job.find(query)
      .populate('department')
      .populate('template')
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, true, jobs, 'Jobs list retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get job opening details
 */
export const getJobById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('department')
      .populate('template');

    if (!job || !job.isActive) {
      return sendResponse(res, 404, false, null, 'Job not found');
    }

    return sendResponse(res, 200, true, job, 'Job details retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * Update job details (Admin/Recruiter)
 */
export const updateJob = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job || !job.isActive) {
      return sendResponse(res, 404, false, null, 'Job not found');
    }

    // Apply edits
    const updates = req.body;
    Object.assign(job, updates);
    await job.save();

    return sendResponse(res, 200, true, job, 'Job updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Soft delete job opening (Admin only)
 */
export const deleteJob = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job || !job.isActive) {
      return sendResponse(res, 404, false, null, 'Job not found');
    }

    job.isActive = false;
    await job.save();

    await logAuditEvent(req, {
      action: 'JOB_DELETED',
      resource: 'Job',
      resourceId: job._id.toString(),
    });

    return sendResponse(res, 200, true, null, 'Job deactivated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get all candidates assigned to this job
 */
export const getJobCandidates = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const candidates = await Candidate.find({ assignedJobs: req.params.id });
    return sendResponse(res, 200, true, candidates, 'Candidates for job retrieved successfully');
  } catch (error) {
    next(error);
  }
};
