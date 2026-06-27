import { Request, Response, NextFunction } from 'express';
import { runAIEvaluation } from '../services/evaluation.service';
import { Evaluation } from '../models/Evaluation.model';
import sendResponse from '../utils/responseHelper';

/**
 * Trigger AI evaluation after candidate completes the interview (overall evaluation)
 */
export const triggerAIInterviewEvaluation = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { interviewId } = req.params;
    const { roundNumber } = req.body; // optional: evaluate a single round instead

    const evalRecord = await runAIEvaluation(interviewId, roundNumber !== undefined ? roundNumber : null);
    return sendResponse(res, 201, true, evalRecord, 'AI interview evaluation computed successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve evaluation results for an interview
 */
export const getInterviewEvaluation = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { interviewId } = req.params;
    const evaluation = await Evaluation.findOne({ interview: interviewId, roundNumber: null });
    
    if (!evaluation) {
      return sendResponse(res, 404, false, null, 'No evaluation data found for this interview');
    }

    return sendResponse(res, 200, true, evaluation, 'Interview evaluation retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve per-round scores
 */
export const getInterviewRoundEvaluations = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { interviewId } = req.params;
    const roundEvaluations = await Evaluation.find({ interview: interviewId, roundNumber: { $ne: null } })
      .sort({ roundNumber: 1 });

    return sendResponse(res, 200, true, roundEvaluations, 'Round evaluations retrieved');
  } catch (error) {
    next(error);
  }
};
