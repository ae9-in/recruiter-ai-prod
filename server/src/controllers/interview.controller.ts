import { Request, Response, NextFunction } from 'express';
import { Interview } from '../models/Interview.model';
import { Candidate } from '../models/Candidate.model';
import { Job } from '../models/Job.model';
import { Template } from '../models/Template.model';
import { Response as CandidateResponse } from '../models/Response.model';
import { generateInvitationToken } from '../utils/jwt';
import { scheduleInterviewSchema, addFeedbackSchema } from '../utils/validators';
import { logAuditEvent, AUDIT_EVENTS } from '../middleware/auditLogger';
import { transporter } from '../config/email';
import { env } from '../config/env';
import sendResponse from '../utils/responseHelper';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

/**
 * Schedule a new interview and generate invitation token
 */
export const scheduleInterview = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const validatedBody = scheduleInterviewSchema.parse(req.body);
    const recruiterId = req.user?.id;

    // Load template to setup assigned questions for round 1
    const template = await Template.findById(validatedBody.template);
    if (!template) {
      return sendResponse(res, 404, false, null, 'Template not found');
    }

    const candidate = await Candidate.findById(validatedBody.candidate);
    if (!candidate) {
      return sendResponse(res, 404, false, null, 'Candidate not found');
    }

    const job = await Job.findById(validatedBody.job);
    if (!job) {
      return sendResponse(res, 404, false, null, 'Job not found');
    }

    const clientIp = req.ip || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || 'unknown';

    // Build rounds state structure based on template rounds
    const roundsState = template.rounds.map((r) => ({
      roundNumber: r.roundNumber,
      status: 'pending' as const,
      startedAt: null,
      completedAt: null,
      assignedQuestions: r.questions, // Copy questions from template
      responses: [],
      evaluation: null,
    }));

    // Create the Interview record (status 'invited')
    const newInterview = new Interview({
      candidate: validatedBody.candidate,
      job: validatedBody.job,
      template: validatedBody.template,
      scheduledAt: validatedBody.scheduledAt,
      expiresAt: validatedBody.expiresAt,
      status: 'invited',
      invitationToken: 'temp', // Updated below
      currentRound: 1,
      rounds: roundsState,
      ipAddress: clientIp,
      userAgent,
    });

    // Generate signed invitation token
    const token = generateInvitationToken(
      newInterview._id.toString(),
      candidate._id.toString(),
      validatedBody.expiresAt
    );

    newInterview.invitationToken = token;
    newInterview.invitationSentAt = new Date();
    await newInterview.save();

    // Send email/SMS if requested
    const invitationLink = `${env.CLIENT_URL}/interview/join/${token}`;

    if (validatedBody.sendEmail) {
      const mailOptions = {
        from: `"${env.FROM_NAME}" <${env.FROM_EMAIL}>`,
        to: candidate.email, // Automatically decrypted in model
        subject: `Your Interview Invitation - ${job.title} at Recruit AI`,
        html: `
          <div style="font-family: Arial, sans-serif; background-color: #0A0D14; color: #F1F5F9; padding: 40px; border-radius: 8px; max-width: 600px; margin: 0 auto; border: 1px solid #2A3347;">
            <h2 style="color: #6366F1; text-align: center;">Recruit AI Interview Invitation</h2>
            <hr style="border: 0; border-top: 1px solid #2A3347; margin: 20px 0;" />
            <p>Hello <strong>${candidate.name}</strong>,</p>
            <p>You have been invited to participate in an automated AI-powered interview for the position of <strong>${job.title}</strong>.</p>
            <div style="background-color: #111827; padding: 20px; border: 1px solid #2A3347; border-radius: 6px; margin: 20px 0;">
              <p style="margin: 5px 0;"><strong>Role:</strong> ${job.title}</p>
              <p style="margin: 5px 0;"><strong>Experience Level:</strong> ${job.experienceLevel.toUpperCase()}</p>
              <p style="margin: 5px 0;"><strong>Interview Link Expires:</strong> ${validatedBody.expiresAt.toLocaleString()}</p>
            </div>
            <p>Ensure you are in a quiet room with a stable internet connection, camera, and microphone before starting.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${invitationLink}" style="background-color: #6366F1; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Start Interview Room</a>
            </div>
            <p style="color: #94A3B8; font-size: 12px; text-align: center;">If the button above does not work, copy and paste this URL into your browser: <br/>${invitationLink}</p>
          </div>
        `,
      };

      await transporter.sendMail(mailOptions);
    }

    await logAuditEvent(req, {
      action: AUDIT_EVENTS.INTERVIEW_CREATED,
      resource: 'Interview',
      resourceId: newInterview._id.toString(),
      metadata: { candidateId: candidate._id, jobId: job._id },
    });

    return sendResponse(res, 201, true, newInterview, 'Interview scheduled and invitation dispatched');
  } catch (error) {
    next(error);
  }
};

/**
 * List interviews with filters
 */
export const listInterviews = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { status, job } = req.query;

    const query: any = {};
    if (status) query.status = status;
    if (job) query.job = job;

    const interviews = await Interview.find(query)
      .populate('candidate')
      .populate('job')
      .populate('template')
      .populate('overallEvaluation')
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, true, interviews, 'Interviews list retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get interview detail (Recruiter/Admin or Candidate token verification)
 */
export const getInterviewById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const interview = await Interview.findById(req.params.id)
      .populate('candidate')
      .populate('job')
      .populate('template')
      .populate('overallEvaluation')
      .populate({
        path: 'rounds.assignedQuestions',
        model: 'Question',
      })
      .populate({
        path: 'rounds.responses',
        model: 'Response',
        populate: {
          path: 'question',
          model: 'Question',
        },
      });

    if (!interview) {
      return sendResponse(res, 404, false, null, 'Interview not found');
    }

    return sendResponse(res, 200, true, interview, 'Interview detail retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * Cancel Interview
 */
export const cancelInterview = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) {
      return sendResponse(res, 404, false, null, 'Interview not found');
    }

    interview.status = 'cancelled';
    await interview.save();

    await logAuditEvent(req, {
      action: AUDIT_EVENTS.INTERVIEW_CANCELLED,
      resource: 'Interview',
      resourceId: interview._id.toString(),
    });

    return sendResponse(res, 200, true, null, 'Interview cancelled successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Validate and Join Interview Room via URL token (Candidate portal entry)
 */
export const joinInterviewRoom = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { token } = req.params;
    const secret = env.JWT_INVITATION_PUBLIC_KEY !== 'mock-public-key'
      ? env.JWT_INVITATION_PUBLIC_KEY
      : env.JWT_ACCESS_SECRET;

    // Decode token
    const decoded: any = require('jsonwebtoken').verify(token, secret);
    
    const interview = await Interview.findById(decoded.interviewId)
      .populate('candidate')
      .populate('job')
      .populate('template')
      .populate({
        path: 'rounds.assignedQuestions',
        model: 'Question',
      });

    if (!interview) {
      return sendResponse(res, 404, false, null, 'Interview not found');
    }

    if (interview.status === 'expired') {
      return sendResponse(res, 400, false, null, 'This interview invitation has expired.');
    }
    if (interview.status === 'cancelled') {
      return sendResponse(res, 400, false, null, 'This interview invitation has been cancelled.');
    }

    // Set status to pending (joined but not started recording yet)
    if (interview.status === 'invited') {
      interview.status = 'pending';
      await interview.save();
    }

    return sendResponse(res, 200, true, { interview, token }, 'Token validated and joined successfully');
  } catch (error) {
    return sendResponse(res, 401, false, null, 'Invalid or expired invitation token');
  }
};

/**
 * Start a specific round
 */
export const startRound = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { id } = req.params; // interviewId
    const interview = await Interview.findById(id);
    if (!interview) {
      return sendResponse(res, 404, false, null, 'Interview not found');
    }

    const roundIndex = interview.rounds.findIndex((r) => r.roundNumber === interview.currentRound);
    if (roundIndex === -1) {
      return sendResponse(res, 400, false, null, 'Active round index mismatch');
    }

    interview.rounds[roundIndex].status = 'in-progress';
    interview.rounds[roundIndex].startedAt = new Date();
    interview.status = 'in-progress';
    await interview.save();

    await logAuditEvent(req, {
      action: AUDIT_EVENTS.INTERVIEW_STARTED,
      resource: 'Interview',
      resourceId: interview._id.toString(),
      metadata: { round: interview.currentRound },
    });

    return sendResponse(res, 200, true, interview, 'Round started successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Submit candidate answer response for a question
 */
export const submitResponse = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { id } = req.params; // interviewId
    const { questionId, answerType, answerText, answerUrl, timeTakenSeconds } = req.body;

    const interview = await Interview.findById(id);
    if (!interview) {
      return sendResponse(res, 404, false, null, 'Interview not found');
    }

    // Create response
    const newResponse = await CandidateResponse.create({
      interview: interview._id,
      question: questionId,
      roundNumber: interview.currentRound,
      answerType,
      answerUrl: answerUrl || null,
      answerText: answerText || null,
      timeTakenSeconds: timeTakenSeconds || 0,
      aiTranscript: answerText || null, // Whisper transcription fallback or synced text
    });

    // Add response to the active round list
    const roundIndex = interview.rounds.findIndex((r) => r.roundNumber === interview.currentRound);
    if (roundIndex !== -1) {
      interview.rounds[roundIndex].responses.push(newResponse._id as any);
      await interview.save();
    }

    return sendResponse(res, 201, true, newResponse, 'Response submitted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Complete the active round
 */
export const completeRound = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { id } = req.params;
    const interview = await Interview.findById(id).populate('template');
    if (!interview) {
      return sendResponse(res, 404, false, null, 'Interview not found');
    }

    const roundIndex = interview.rounds.findIndex((r) => r.roundNumber === interview.currentRound);
    if (roundIndex === -1) {
      return sendResponse(res, 400, false, null, 'Active round mismatch');
    }

    interview.rounds[roundIndex].status = 'completed';
    interview.rounds[roundIndex].completedAt = new Date();

    const template = interview.template as any;
    
    // Check if there is a next round
    if (interview.currentRound < template.rounds.length) {
      interview.currentRound += 1;
      interview.status = 'pending'; // intermediate status for next round joining
    } else {
      interview.status = 'completed';
    }

    await interview.save();

    await logAuditEvent(req, {
      action: AUDIT_EVENTS.INTERVIEW_COMPLETED,
      resource: 'Interview',
      resourceId: interview._id.toString(),
      metadata: { status: interview.status },
    });

    return sendResponse(res, 200, true, interview, 'Round completed successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Update recruiter decision feedback
 */
export const addRecruiterDecision = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { id } = req.params;
    const { feedback, decision } = addFeedbackSchema.parse(req.body);

    const interview = await Interview.findById(id).populate('candidate');
    if (!interview) {
      return sendResponse(res, 404, false, null, 'Interview not found');
    }

    const recruiterId = req.user?.id;

    interview.recruiterFeedback = feedback;
    interview.recruiterDecision = decision;
    interview.recruiterDecidedBy = recruiterId as any;
    interview.recruiterDecidedAt = new Date();
    await interview.save();

    await logAuditEvent(req, {
      action: AUDIT_EVENTS.DECISION_RECORDED,
      resource: 'Interview',
      resourceId: interview._id.toString(),
      metadata: { decision, recruiterId },
    });

    return sendResponse(res, 200, true, interview, 'Recruiter decision recorded successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get proctor flags list
 */
export const getProctorFlags = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const interview = await Interview.findById(req.params.id, 'proctoringFlags');
    if (!interview) {
      return sendResponse(res, 404, false, null, 'Interview not found');
    }
    return sendResponse(res, 200, true, interview.proctoringFlags, 'Proctoring logs retrieved');
  } catch (error) {
    next(error);
  }
};
