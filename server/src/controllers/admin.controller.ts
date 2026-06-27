import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User.model';
import { Department } from '../models/Department.model';
import { AuditLog } from '../models/AuditLog.model';
import { logAuditEvent, AUDIT_EVENTS } from '../middleware/auditLogger';
import sendResponse from '../utils/responseHelper';

// Temporary In-Memory configuration for AI settings to keep database simple
let aiConfiguration = {
  weights: {
    technical: 40,
    communication: 30,
    confidence: 15,
    relevance: 10,
    aptitude: 5,
  },
  followUpThreshold: 60,
  selectedModel: 'gpt-4o',
  evaluationPrompt: 'You are an expert recruiter and interview evaluator...',
};

/**
 * List all platform users
 */
export const listUsers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const users = await User.find({}, '-passwordHash -refreshTokens -mfaSecret')
      .populate('department')
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, true, users, 'Users list retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Update user status or roles
 */
export const updateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { id } = req.params;
    const { role, isActive, department } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return sendResponse(res, 404, false, null, 'User not found');
    }

    if (role) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;
    if (department !== undefined) user.department = department || undefined;

    await user.save();

    await logAuditEvent(req, {
      action: 'ADMIN_USER_UPDATED',
      resource: 'User',
      resourceId: user._id.toString(),
      metadata: { role, isActive },
    });

    return sendResponse(res, 200, true, user, 'User details updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Deactivate user account
 */
export const deactivateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) {
      return sendResponse(res, 404, false, null, 'User not found');
    }

    user.isActive = false;
    await user.save();

    await logAuditEvent(req, {
      action: AUDIT_EVENTS.ADMIN_USER_DEACTIVATED,
      resource: 'User',
      resourceId: user._id.toString(),
    });

    return sendResponse(res, 200, true, null, 'User account deactivated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get paginated audit logs
 */
export const getAuditLogs = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { action, actor, limit = 50, page = 1 } = req.query;

    const query: any = {};
    if (action) query.action = action;
    if (actor) query.actor = actor;

    const parsedLimit = parseInt(limit as string, 10);
    const parsedPage = parseInt(page as string, 10);
    const skip = (parsedPage - 1) * parsedLimit;

    const logs = await AuditLog.find(query)
      .populate('actor', 'name email')
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parsedLimit);

    const total = await AuditLog.countDocuments(query);

    return sendResponse(
      res,
      200,
      true,
      {
        logs,
        pagination: {
          total,
          limit: parsedLimit,
          page: parsedPage,
          pages: Math.ceil(total / parsedLimit),
        },
      },
      'Audit logs fetched successfully'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * List all departments
 */
export const listDepartments = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    return sendResponse(res, 200, true, departments, 'Departments list retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new department code block
 */
export const createDepartment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { name, code } = req.body;
    if (!name || !code) {
      return sendResponse(res, 400, false, null, 'Department Name and Code are required');
    }

    const newDept = await Department.create({ name, code });
    return sendResponse(res, 201, true, newDept, 'Department created successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Update department status or name
 */
export const updateDepartment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { id } = req.params;
    const { name, code, isActive } = req.body;

    const dept = await Department.findById(id);
    if (!dept) {
      return sendResponse(res, 404, false, null, 'Department not found');
    }

    if (name) dept.name = name;
    if (code) dept.code = code;
    if (isActive !== undefined) dept.isActive = isActive;

    await dept.save();
    return sendResponse(res, 200, true, dept, 'Department updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get AI configuration
 */
export const getAIConfig = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    return sendResponse(res, 200, true, aiConfiguration, 'AI Configuration retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Update AI config evaluation weights or prompt guidelines
 */
export const updateAIConfig = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { weights, followUpThreshold, selectedModel, evaluationPrompt } = req.body;

    if (weights) {
      const sum =
        (weights.technical || 0) +
        (weights.communication || 0) +
        (weights.confidence || 0) +
        (weights.relevance || 0) +
        (weights.aptitude || 0);

      if (sum !== 100) {
        return sendResponse(res, 400, false, null, 'AI Evaluation Weights must sum to 100%');
      }
      aiConfiguration.weights = { ...aiConfiguration.weights, ...weights };
    }

    if (followUpThreshold !== undefined) aiConfiguration.followUpThreshold = followUpThreshold;
    if (selectedModel) aiConfiguration.selectedModel = selectedModel;
    if (evaluationPrompt) aiConfiguration.evaluationPrompt = evaluationPrompt;

    await logAuditEvent(req, {
      action: 'AI_CONFIG_UPDATED',
      resource: 'AIConfig',
      metadata: { config: aiConfiguration },
    });

    return sendResponse(res, 200, true, aiConfiguration, 'AI Configuration updated successfully');
  } catch (error) {
    next(error);
  }
};
