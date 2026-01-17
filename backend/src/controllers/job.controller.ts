import { Request, Response, NextFunction } from 'express';
import { JobService } from '../services/job.service.js';
import { AuthService } from '../services/auth.service.js';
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
    private static authService = new AuthService();

    static async getJobs(req: Request, res: Response, next: NextFunction) {
        try {
            const query = getJobsSchema.parse(req.query);
            let preferredRoles: string[] = [];
            let userSkills: string[] = [];

            // If no keyword is provided, check if we can personalize results
            if (!query.keyword) {
                // @ts-ignore
                const userId = req.user?.userId;
                if (userId) {
                    const user = await JobController.authService.getUserById(userId);
                    if (user) {
                        if (user.preferredRoles && user.preferredRoles.length > 0) {
                            preferredRoles = user.preferredRoles;
                        }
                        if (user.skills && user.skills.length > 0) {
                            userSkills = user.skills;
                        }
                        console.log('[JobController] Filtering with roles:', preferredRoles, 'skills:', userSkills);
                    } else {
                        console.log('[JobController] User not found:', userId);
                    }
                } else {
                    console.log('[JobController] No userId in request');
                }
            }

            const result = await JobController.jobService.getJobs({
                ...query,
                page: query.page ? Number(query.page) : undefined,
                limit: query.limit ? Number(query.limit) : undefined,
                preferredRoles,
                userSkills
            });

            res.json(result);
        } catch (error) {
            next(error);
        }
    }
}
