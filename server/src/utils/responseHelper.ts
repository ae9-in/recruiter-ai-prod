import { Response } from 'express';

/**
 * Standardized API response dispatcher.
 */
export const sendResponse = (
  res: Response,
  statusCode: number,
  success: boolean,
  data?: any,
  message?: string,
  errors?: any[]
) => {
  return res.status(statusCode).json({
    success,
    data,
    message,
    errors,
  });
};

export default sendResponse;
