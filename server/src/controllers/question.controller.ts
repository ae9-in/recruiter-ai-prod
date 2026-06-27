import { Request, Response, NextFunction } from 'express';
import { Question } from '../models/Question.model';
import { questionCreateSchema } from '../utils/validators';
import { logAuditEvent, AUDIT_EVENTS } from '../middleware/auditLogger';
import sendResponse from '../utils/responseHelper';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

/**
 * Create a new question
 */
export const createQuestion = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const validatedBody = questionCreateSchema.parse(req.body);
    const createdBy = req.user?.id;

    const newQuestion = await Question.create({
      ...validatedBody,
      createdBy,
    });

    await logAuditEvent(req, {
      action: AUDIT_EVENTS.QUESTION_CREATED,
      resource: 'Question',
      resourceId: newQuestion._id.toString(),
    });

    return sendResponse(res, 201, true, newQuestion, 'Question created successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * List questions with filters
 */
export const listQuestions = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { category, difficulty, search } = req.query;

    const query: any = { isActive: true };
    if (category) query.category = category;
    if (difficulty) query.difficulty = difficulty;
    if (search) {
      query.text = { $regex: search, $options: 'i' };
    }

    const questions = await Question.find(query).sort({ createdAt: -1 });
    return sendResponse(res, 200, true, questions, 'Questions list retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get question details
 */
export const getQuestionById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question || !question.isActive) {
      return sendResponse(res, 404, false, null, 'Question not found');
    }
    return sendResponse(res, 200, true, question, 'Question details retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * Update question
 */
export const updateQuestion = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question || !question.isActive) {
      return sendResponse(res, 404, false, null, 'Question not found');
    }

    const updates = req.body;
    Object.assign(question, updates);
    await question.save();

    return sendResponse(res, 200, true, question, 'Question updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Soft delete question (Admin only)
 */
export const deleteQuestion = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question || !question.isActive) {
      return sendResponse(res, 404, false, null, 'Question not found');
    }

    question.isActive = false;
    await question.save();

    await logAuditEvent(req, {
      action: AUDIT_EVENTS.QUESTION_DELETED,
      resource: 'Question',
      resourceId: question._id.toString(),
    });

    return sendResponse(res, 200, true, null, 'Question deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Bulk Import from CSV text
 */
export const bulkImportQuestions = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { csvText } = req.body;
    if (!csvText || typeof csvText !== 'string') {
      return sendResponse(res, 400, false, null, 'csvText string is required in request body');
    }

    const createdBy = req.user?.id;
    const lines = csvText.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);

    const questionsToCreate: any[] = [];
    
    // Skip header row if present
    const startIndex = lines[0].toLowerCase().includes('text') ? 1 : 0;

    for (let i = startIndex; i < lines.length; i++) {
      const line = lines[i];
      // Basic CSV splitter (handles commas inside quotes simply or splits raw)
      const parts = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
      if (parts.length < 3) continue;

      const text = parts[0].replace(/^"|"$/g, '').trim();
      const category = parts[1].toLowerCase().trim() as any;
      const difficulty = parts[2].toLowerCase().trim() as any;
      const expectedAnswer = parts[3] ? parts[3].replace(/^"|"$/g, '').trim() : null;
      const timeLimitSeconds = parts[4] ? parseInt(parts[4].trim(), 10) : 60;

      // Validate category and difficulty
      if (
        !['technical', 'hr', 'aptitude', 'communication', 'situational'].includes(category) ||
        !['easy', 'medium', 'hard'].includes(difficulty)
      ) {
        continue;
      }

      questionsToCreate.push({
        text,
        category,
        difficulty,
        expectedAnswer,
        timeLimitSeconds: isNaN(timeLimitSeconds) ? 60 : timeLimitSeconds,
        createdBy,
        isActive: true,
      });
    }

    if (questionsToCreate.length === 0) {
      return sendResponse(res, 400, false, null, 'No valid questions could be parsed from the CSV text');
    }

    const imported = await Question.insertMany(questionsToCreate);

    await logAuditEvent(req, {
      action: 'QUESTIONS_BULK_IMPORTED',
      resource: 'Question',
      metadata: { count: imported.length },
    });

    return sendResponse(res, 201, true, imported, `${imported.length} questions bulk imported successfully`);
  } catch (error) {
    next(error);
  }
};
