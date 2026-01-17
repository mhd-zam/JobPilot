
import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { logger } from '../utils/logger.js';

export class AppError extends Error {
    public statusCode: number;
    public isOperational: boolean;

    constructor(message: string, statusCode = 500, isOperational = true) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        Error.captureStackTrace(this, this.constructor);
    }
}

export const errorHandler = (
    err: Error | AppError,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    let error = err;
    let statusCode = 500;
    let errorMessage = 'Internal Server Error';
    let details: any = null;

    // 1. Zod Validation Errors
    if (error instanceof ZodError) {
        statusCode = 400;
        errorMessage = 'Validation Error';
        details = error.flatten().fieldErrors;
    }
    // 2. Operational App Errors (e.g. 404, 403)
    else if (error instanceof AppError) {
        statusCode = error.statusCode;
        errorMessage = error.message;
    }
    // 3. Unexpected (Programming) Errors
    else {
        logger.error('Unexpected Error:', {
            message: error.message,
            stack: error.stack,
            path: req.path,
            method: req.method,
        });
    }

    res.status(statusCode).json({
        success: false,
        error: errorMessage,
        ...(details && { details }),
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
    });
};
