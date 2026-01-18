import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma.js';
import { AiService } from '../services/ai.service.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { AppError } from '../middleware/error.middleware.js'; // Assuming custom error class

export class ApplicationController {
    private static aiService = new AiService();

    static async generate(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as AuthRequest).user?.userId;
            const { jobId } = req.body;

            if (!userId) {
                res.status(401).json({ success: false, message: 'Unauthorized' });
                return;
            }

            if (!jobId) {
                res.status(400).json({ success: false, message: 'Job ID is required' });
                return;
            }

            // 1. Fetch User and Job
            const user = await prisma.user.findUnique({ where: { id: userId } });
            const job = await prisma.job.findUnique({ where: { id: jobId } });

            if (!user || !user.resumeText) {
                res.status(400).json({ success: false, message: 'User resume not found. Please upload a resume first.' });
                return;
            }

            if (!job || !job.description) {
                res.status(404).json({ success: false, message: 'Job or job description not found.' });
                return;
            }

            // 2. Generate Materials
            // We could check for existing one to avoid re-generating if status is 'GENERATED'
            // But 'Upsert' logic in plan implies we might want to regenerate or just fetch if exists.
            // For now, let's always generate if called, or maybe check if we *should* regenerate.
            // The prompt says "generate new materials (upsert if exists)".

            // Run in parallel
            const [coverLetter, customResume] = await Promise.all([
                ApplicationController.aiService.generateCoverLetter(user.resumeText, job.description),
                ApplicationController.aiService.generateTailoredResume(user.resumeText, job.description)
            ]);

            // 3. Save to Database
            let application = await prisma.generatedApplication.findFirst({
                where: { userId, jobId }
            });

            if (application) {
                application = await prisma.generatedApplication.update({
                    where: { id: application.id },
                    data: {
                        coverLetter,
                        customResume,
                        status: 'GENERATED'
                    }
                });
            } else {
                application = await prisma.generatedApplication.create({
                    data: {
                        userId,
                        jobId,
                        coverLetter,
                        customResume,
                        status: 'GENERATED'
                    }
                });
            }

            // Wait, upsert requires a unique constraint.
            // If the schema doesn't have @@unique([userId, jobId]), upsert won't work with that combination.
            // I'll implement findFirst + update/create logic manually to be safe.

            res.json({ success: true, application });

        } catch (error) {
            next(error);
        }
    }

    static async getByJob(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as AuthRequest).user?.userId;
            const { jobId } = req.params;

            if (!userId) {
                res.status(401).json({ success: false, message: 'Unauthorized' });
                return;
            }

            const application = await prisma.generatedApplication.findFirst({
                where: {
                    userId,
                    jobId
                }
            });

            res.json({ success: true, application });
        } catch (error) {
            next(error);
        }
    }
}
