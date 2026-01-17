import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service.js';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth.middleware.js';

const registerSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    name: z.string().optional(),
});

const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});

export class AuthController {
    private static authService = new AuthService();

    static async register(req: Request, res: Response, next: NextFunction) {
        try {
            const data = registerSchema.parse(req.body);
            const result = await AuthController.authService.register(data);
            res.status(201).json({
                message: 'User registered successfully',
                ...result,
            });
        } catch (error) {
            next(error);
        }
    }

    static async login(req: Request, res: Response, next: NextFunction) {
        try {
            const data = loginSchema.parse(req.body);
            const result = await AuthController.authService.login(data);
            res.status(200).json({
                message: 'Login successful',
                ...result,
            });
        } catch (error) {
            next(error);
        }
    }

    static async getMe(req: Request, res: Response, next: NextFunction) {
        try {
            // @ts-ignore - Check compatibility with new middleware
            const userId = (req as AuthRequest).user?.userId;

            // Middleware should guarantee this, but good to be safe or rely on service/repo behavior
            if (!userId) {
                throw new Error('Unauthorized: No user ID attached');
            }

            const user = await AuthController.authService.getUserById(userId);
            res.json({ user });
        } catch (error) {
            next(error);
        }
    }
}

