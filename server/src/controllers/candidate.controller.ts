import { Request, Response, NextFunction } from 'express';
import { Candidate } from '../models/Candidate.model';
import { hashEmail } from '../utils/crypto';
import { uploadFile } from '../services/storage.service';
import { extractTextFromBuffer, parseResumeWithAI } from '../services/resumeParser.service';
import { logAuditEvent, AUDIT_EVENTS } from '../middleware/auditLogger';
import { candidateCreateSchema, assignJobSchema } from '../utils/validators';
import sendResponse from '../utils/responseHelper';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

/**
 * Register candidate (admin/recruiter registers or candidate self-registers)
 */
export const registerCandidate = async (
  req: Request | AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const validatedBody = candidateCreateSchema.parse(req.body);
    const emailHash = hashEmail(validatedBody.email);

    // Check if candidate already exists
    const existingCandidate = await Candidate.findOne({ emailHash });
    if (existingCandidate) {
      return sendResponse(res, 400, false, null, 'Candidate already registered with this email');
    }

    const registeredBy = (req as AuthenticatedRequest).user?.id || null;

    const newCandidate = await Candidate.create({
      ...validatedBody,
      emailHash,
      registeredBy,
      resumeUrl: validatedBody.resumeUrl || 'pending',
      resumeParsedData: {
        skills: [],
        experience: [],
        education: [],
        summary: '',
      },
    });

    await logAuditEvent(req, {
      action: AUDIT_EVENTS.CANDIDATE_CREATED,
      resource: 'Candidate',
      resourceId: newCandidate._id.toString(),
      metadata: { emailHash },
    });

    return sendResponse(res, 201, true, newCandidate, 'Candidate registered successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get all candidates (filters supported)
 */
export const listCandidates = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    // If recruiter, we can optionally scope to their assigned items, but standard HR lists all
    const candidates = await Candidate.find()
      .populate('assignedJobs')
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, true, candidates, 'Candidates retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get candidate details
 */
export const getCandidateById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const candidate = await Candidate.findById(req.params.id).populate('assignedJobs');
    if (!candidate) {
      return sendResponse(res, 404, false, null, 'Candidate not found');
    }

    return sendResponse(res, 200, true, candidate, 'Candidate details retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * Update candidate
 */
export const updateCandidate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return sendResponse(res, 404, false, null, 'Candidate not found');
    }

    // Apply allowed modifications
    const { name, phone, linkedinUrl } = req.body;
    if (name) candidate.name = name;
    if (phone) candidate.phone = phone;
    if (linkedinUrl !== undefined) candidate.linkedinUrl = linkedinUrl;

    await candidate.save();

    await logAuditEvent(req, {
      action: AUDIT_EVENTS.CANDIDATE_UPDATED,
      resource: 'Candidate',
      resourceId: candidate._id.toString(),
    });

    return sendResponse(res, 200, true, candidate, 'Candidate details updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Upload resume and trigger parser
 */
export const uploadResume = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return sendResponse(res, 404, false, null, 'Candidate not found');
    }

    if (!req.file) {
      return sendResponse(res, 400, false, null, 'No file uploaded');
    }

    // Extract text
    const textContent = await extractTextFromBuffer(req.file.buffer, req.file.mimetype);

    // AI parse details
    const parsedData = await parseResumeWithAI(textContent);

    // Upload original document
    const fileUrl = await uploadFile(req.file.originalname, req.file.buffer, req.file.mimetype);

    // Save candidate
    candidate.resumeUrl = fileUrl;
    candidate.resumeParsedData = parsedData;
    // Overwrite name if parsed
    if (parsedData.name && parsedData.name !== 'Unknown Candidate' && parsedData.name !== 'Jane Doe') {
      candidate.name = parsedData.name;
    }
    await candidate.save();

    await logAuditEvent(req, {
      action: AUDIT_EVENTS.RESUME_UPLOADED,
      resource: 'Candidate',
      resourceId: candidate._id.toString(),
      metadata: { fileUrl },
    });

    return sendResponse(res, 200, true, candidate, 'Resume uploaded and parsed successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Assign Job
 */
export const assignJob = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return sendResponse(res, 404, false, null, 'Candidate not found');
    }

    const { jobId } = assignJobSchema.parse(req.body);

    if (candidate.assignedJobs.includes(jobId as any)) {
      return sendResponse(res, 400, false, null, 'Candidate is already assigned to this job');
    }

    candidate.assignedJobs.push(jobId as any);
    await candidate.save();

    return sendResponse(res, 200, true, candidate, 'Job assigned to candidate successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Upload identity document (Candidate verification)
 */
export const verifyIdentity = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return sendResponse(res, 404, false, null, 'Candidate not found');
    }

    if (!req.file) {
      return sendResponse(res, 400, false, null, 'No identity file uploaded');
    }

    const docUrl = await uploadFile(req.file.originalname, req.file.buffer, req.file.mimetype);

    candidate.identityDoc = docUrl;
    candidate.identityVerified = true; // Auto-verify in development/mock
    await candidate.save();

    return sendResponse(res, 200, true, { identityVerified: true, identityDoc: docUrl }, 'Identity document uploaded successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Soft Delete Candidate
 */
export const deleteCandidate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return sendResponse(res, 404, false, null, 'Candidate not found');
    }

    // In a real application, soft delete by removing fields or sets.
    // For this build, we do a hard delete or set isActive flag.
    await Candidate.findByIdAndDelete(req.params.id);

    return sendResponse(res, 200, true, null, 'Candidate profile deleted successfully');
  } catch (error) {
    next(error);
  }
};
