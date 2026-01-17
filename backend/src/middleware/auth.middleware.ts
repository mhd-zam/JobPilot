import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { AppError } from './error.middleware.js';

export interface AuthRequest extends Request {
    user?: {
        userId: string;
    };
}

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return next(new AppError('Access denied: No token provided', 401));
    }

    try {
        const decoded = jwt.verify(token, config.JWT_SECRET) as { userId: string };
        (req as AuthRequest).user = decoded;
        next();
    } catch (error) {
        return next(new AppError('Invalid token', 403));
    }
};
