import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';

export interface CustomError extends Error {
  statusCode?: number;
  errors?: any[];
}

/**
 * Global Express Error Handler.
 * Prevents stack trace leakage in production.
 */
export const errorHandler = (
  err: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  console.error(`💥 Error [${statusCode}] on ${req.method} ${req.url}:`, {
    message,
    stack: env.NODE_ENV === 'development' ? err.stack : undefined,
    errors: err.errors,
  });

  res.status(statusCode).json({
    success: false,
    message: env.NODE_ENV === 'production' && statusCode === 500 ? 'An unexpected error occurred.' : message,
    errors: err.errors || undefined,
    stack: env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};
