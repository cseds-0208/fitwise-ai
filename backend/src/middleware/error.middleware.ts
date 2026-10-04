import { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('[Error caught by global handler]:', err.message || err);

  const statusCode = err.statusCode || (err.name === 'UnauthorizedError' ? 401 : 500);

  res.status(statusCode).json({
    success: false,
    error: err.message || 'An unexpected server error occurred.',
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
  });
};
