import { Request, Response, NextFunction } from 'express';
import { Template } from '../models/Template.model';
import { templateCreateSchema } from '../utils/validators';
import sendResponse from '../utils/responseHelper';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

/**
 * Create an interview structure template
 */
export const createTemplate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const validatedBody = templateCreateSchema.parse(req.body);
    const createdBy = req.user?.id;

    const newTemplate = await Template.create({
      ...validatedBody,
      createdBy,
    });

    return sendResponse(res, 201, true, newTemplate, 'Template created successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * List all templates
 */
export const listTemplates = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const templates = await Template.find()
      .populate('department')
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, true, templates, 'Templates retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get template details
 */
export const getTemplateById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const template = await Template.findById(req.params.id)
      .populate('department')
      .populate({
        path: 'rounds.questions',
        model: 'Question',
      });

    if (!template) {
      return sendResponse(res, 404, false, null, 'Template not found');
    }

    return sendResponse(res, 200, true, template, 'Template details retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * Update template
 */
export const updateTemplate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) {
      return sendResponse(res, 404, false, null, 'Template not found');
    }

    const updates = req.body;
    Object.assign(template, updates);
    await template.save();

    return sendResponse(res, 200, true, template, 'Template updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Delete template (Admin only)
 */
export const deleteTemplate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const template = await Template.findByIdAndDelete(req.params.id);
    if (!template) {
      return sendResponse(res, 404, false, null, 'Template not found');
    }

    return sendResponse(res, 200, true, null, 'Template deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Duplicate (clone) template
 */
export const duplicateTemplate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const originalTemplate = await Template.findById(req.params.id);
    if (!originalTemplate) {
      return sendResponse(res, 404, false, null, 'Original template not found');
    }

    const createdBy = req.user?.id;

    // Create copy
    const clonedTemplate = await Template.create({
      name: `${originalTemplate.name} (Copy)`,
      role: originalTemplate.role,
      department: originalTemplate.department,
      rounds: originalTemplate.rounds,
      evaluationCriteria: originalTemplate.evaluationCriteria,
      createdBy,
    });

    return sendResponse(res, 201, true, clonedTemplate, 'Template duplicated successfully');
  } catch (error) {
    next(error);
  }
};
