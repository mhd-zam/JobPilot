import { Request, Response, NextFunction } from 'express';
import { UserRepository } from '../repositories/user.repository.js';
import { UserService } from '../services/user.service.js';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth.middleware.js';

const updateProfileSchema = z.object({
    name: z.string().optional(),
    skills: z.array(z.string()).optional(),
    experienceLevel: z.string().optional(),
    preferredRoles: z.array(z.string()).optional(),
    preferredLocations: z.array(z.string()).optional(),
});

export class UserController {
    private static userRepository = new UserRepository();

    static async updateProfile(req: Request, res: Response, next: NextFunction) {
        try {
            // @ts-ignore
            const userId = (req as AuthRequest).user?.userId;

            if (!userId) {
                res.status(401).json({ message: "Unauthorized" });
                return;
            }

            const data = updateProfileSchema.parse(req.body);

            const updatedUser = await UserController.userRepository.updateProfile(userId, data);

            res.json({
                success: true,
                message: "Profile updated successfully",
                user: updatedUser
            });
        } catch (error) {
            next(error);
        }
    }

    static async getProfile(req: Request, res: Response, next: NextFunction) {
        try {
            // @ts-ignore
            const userId = (req as AuthRequest).user?.userId;
            if (!userId) {
                res.status(401).json({ message: "Unauthorized" });
                return;
            }

            const user = await UserController.userRepository.findById(userId);
            if (!user) {
                res.status(404).json({ message: "User not found" });
                return;
            }

            res.json({ user });
        } catch (error) {
            next(error);
        }
    }

    static async addTargetSkill(req: Request, res: Response, next: NextFunction) {
        try {
            // @ts-ignore
            const userId = (req as AuthRequest).user?.userId;
            const { skill } = req.body;

            if (!userId) {
                res.status(401).json({ message: "Unauthorized" });
                return;
            }
            if (!skill) {
                res.status(400).json({ message: "Skill is required" });
                return;
            }

            const user = await UserService.addTargetSkill(userId, skill);
            res.json({ success: true, user });
        } catch (error) {
            next(error);
        }
    }

    static async removeTargetSkill(req: Request, res: Response, next: NextFunction) {
        try {
            // @ts-ignore
            const userId = (req as AuthRequest).user?.userId;
            const { skill } = req.params;

            if (!userId) {
                res.status(401).json({ message: "Unauthorized" });
                return;
            }
            if (!skill) {
                res.status(400).json({ message: "Skill is required" });
                return;
            }

            const user = await UserService.removeTargetSkill(userId, skill);
            res.json({ success: true, user });
        } catch (error) {
            next(error);
        }
    }
}
