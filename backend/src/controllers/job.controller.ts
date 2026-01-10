import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const JobController = {
    getJobs: async (req: Request, res: Response) => {
        try {
            const jobs = await prisma.job.findMany({
                orderBy: { scrapedAt: 'desc' }
            });
            res.json({ success: true, data: jobs });
        } catch (error) {
            console.error('Error fetching jobs:', error);
            res.status(500).json({ success: false, error: 'Failed to fetch jobs' });
        }
    }
};
