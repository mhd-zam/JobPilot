import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AiService } from '../services/ai.service.js';
import { AppError } from '../middleware/error.middleware.js';
import { parseFile } from '../utils/file-parser.js';
import { createHash } from 'crypto';
import { prisma } from '../utils/prisma.js';

const resumeSchema = z.object({
    resumeText: z.string().min(50, "Resume text is too short"),
});

import { UserRepository } from '../repositories/user.repository.js';

export class ResumeController {
    private static aiService = new AiService();
    private static userRepository = new UserRepository();

    /**
     * Generate a hash from job description for cache lookup
     */
    private static hashJobDescription(text: string): string {
        return createHash('sha256').update(text.trim().toLowerCase()).digest('hex').substring(0, 32);
    }

    static async updateResume(req: Request, res: Response, next: NextFunction) {
        try {
            // @ts-ignore
            const userId = (req as AuthRequest).user?.userId;

            let resumeText = req.body.resumeText;

            // Handle File Upload
            if (req.file) {
                const { buffer, mimetype } = req.file;
                resumeText = await parseFile(buffer, mimetype);
            }

            if (!resumeText) {
                throw new AppError("Resume text or file is required", 400);
            }

            // 1. Save Resume Text
            await ResumeController.userRepository.updateProfile(userId, { resumeText });

            // 2. Extract Profile via AI
            const profile = await ResumeController.aiService.extractProfile(resumeText);

            // 3. Update User Profile with AI Insights
            const updatedUser = await ResumeController.userRepository.updateProfile(userId, {
                skills: profile.skills,
                experienceLevel: profile.experienceLevel,
                preferredRoles: profile.preferredRoles,
                preferredLocations: profile.preferredLocations
            });

            res.json({ success: true, message: 'Resume uploaded and profile extracted successfully', user: updatedUser });
        } catch (error) {
            next(error);
        }
    }

    static async analyzeJobMatch(req: Request, res: Response, next: NextFunction) {
        try {
            const { jobDescription } = req.body;
            // @ts-ignore
            const userId = (req as AuthRequest).user?.userId;

            if (!userId) throw new Error("Unauthorized");
            if (!jobDescription) throw new Error("Job Description is required");

            // Get user's resume
            const user = await ResumeController.userRepository.findById(userId);
            if (!user?.resumeText) {
                res.status(400).json({ message: "Please upload your resume first" });
                return;
            }

            // Generate hash for cache lookup
            const jobDescHash = ResumeController.hashJobDescription(jobDescription);

            // Check cache first
            const cached = await prisma.jobAnalysisCache.findUnique({
                where: {
                    userId_jobDescHash: {
                        userId,
                        jobDescHash
                    }
                }
            });

            if (cached) {
                // Return cached result with same format as AI response
                res.json({
                    score: cached.matchScore,
                    reason: cached.matchAnalysis,
                    missingSkills: cached.missingSkills,
                    matchingSkills: cached.matchingSkills,
                    fromCache: true
                });
                return;
            }

            // Cache miss - call AI
            const analysis = await ResumeController.aiService.analyzeMatch(user.resumeText, jobDescription);

            // Store in cache (upsert to handle duplicate requests from React StrictMode)
            await prisma.jobAnalysisCache.upsert({
                where: {
                    userId_jobDescHash: {
                        userId,
                        jobDescHash
                    }
                },
                update: {
                    matchScore: analysis.score || 0,
                    matchAnalysis: analysis.reason || '',
                    missingSkills: analysis.missingSkills || [],
                    matchingSkills: analysis.matchingSkills || []
                },
                create: {
                    userId,
                    jobDescHash,
                    matchScore: analysis.score || 0,
                    matchAnalysis: analysis.reason || '',
                    missingSkills: analysis.missingSkills || [],
                    matchingSkills: analysis.matchingSkills || []
                }
            });

            res.json({ ...analysis, fromCache: false });
        } catch (error) {
            next(error);
        }
    }
}
