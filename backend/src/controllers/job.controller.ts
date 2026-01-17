import { Request, Response, NextFunction } from 'express';
import { JobService } from '../services/job.service.js';
import { z } from 'zod';

const getJobsSchema = z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    keyword: z.string().optional(),
    location: z.string().optional(),
    source: z.string().optional(),
    dateRange: z.string().optional(),
});

export class JobController {
    private static jobService = new JobService();

    static async getJobs(req: Request, res: Response, next: NextFunction) {
        try {
            const query = getJobsSchema.parse(req.query);
            let preferredRoles: string[] = [];

            // If no keyword is provided, check if we can personalize results
            if (!query.keyword) {
                // @ts-ignore
                const userId = req.user?.userId;
                if (userId) {
                    // We need to fetch the user to get their preferences
                    // Ideally check cache or use a lightweight query, but strict separation concerns:
                    // We'll use AuthService or Prisma directly here for 'smart feed' logic
                    // For now, let's assume we can get it via AuthService or just inject it if we had a userService.
                    // To keep it simple without circular deps, let's use a quick Prisma call or AuthService.

                    // Actually, let's use the AuthService since it's already serving AuthController
                    const authService = new (require('../services/auth.service').AuthService)();
                    const user = await authService.getUserById(userId);
                    if (user && user.preferredRoles) {
                        preferredRoles = user.preferredRoles;
                    }
                }
            }

            // Convert page/limit to numbers for the service if needed, 
            // but the service handles "Number(params.page)" internally currently.
            // Ideally we'd refine the schema to transform, but let's keep it simple for now matching existing service.

            const result = await JobController.jobService.getJobs({
                ...query,
                page: query.page ? Number(query.page) : undefined,
                limit: query.limit ? Number(query.limit) : undefined,
                preferredRoles
            });

            res.json(result);
        } catch (error) {
            next(error);
        }
    }
}

