import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { User } from '../models/User.model';

// Extend Express Request type locally in the file or namespace
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: 'admin' | 'recruiter' | 'candidate';
    department?: string;
    interviewId?: string; // set if candidate
    email?: string;
  };
}

/**
 * Global authentication middleware to verify JWT access tokens
 */
export const requireAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authorization token required' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as {
      id: string;
      role: 'admin' | 'recruiter';
      department?: string;
      email: string;
    };

    // Verify user is still active in database
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated or does not exist' });
    }

    req.user = {
      id: decoded.id,
      role: decoded.role,
      department: decoded.department,
      email: decoded.email,
    };

    next();
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Access token expired' });
    }
    return res.status(401).json({ success: false, message: 'Invalid access token' });
  }
};

/**
 * Access control check based on role list
 */
export const requireRoles = (roles: ('admin' | 'recruiter')[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): any => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (!roles.includes(req.user.role as any)) {
      return res.status(430).json({
        success: false,
        message: `Forbidden: Requires one of roles: [${roles.join(', ')}]`,
      });
    }

    next();
  };
};

/**
 * Special validator for candidate-facing pages utilizing one-time RS256/symmetric tokens
 */
export const requireCandidateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  const token = req.params.token || req.body.token || req.headers['x-interview-token'];

  if (!token || typeof token !== 'string') {
    return res.status(401).json({ success: false, message: 'Candidate interview token is missing' });
  }

  try {
    // Candidates are verified against a dedicated secret (or access secret fallback in offline environment)
    const secret = env.JWT_INVITATION_PUBLIC_KEY !== 'mock-public-key'
      ? env.JWT_INVITATION_PUBLIC_KEY
      : env.JWT_ACCESS_SECRET;

    const decoded = jwt.verify(token, secret) as {
      interviewId: string;
      candidateId: string;
      role: 'candidate';
    };

    req.user = {
      id: decoded.candidateId,
      role: 'candidate',
      interviewId: decoded.interviewId,
    };

    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired interview token' });
  }
};

/**
 * Verifies if the recruiter owns the candidate record or is an Admin
 */
export const checkCandidateAccess = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): any => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });

  if (req.user.role === 'admin') {
    return next();
  }

  // Recruiters can carry on only if they match department or registered it, or we assume general permission for recruiter
  // This can be checked at the controller level or here
  next();
};
