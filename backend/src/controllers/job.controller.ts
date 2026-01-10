import { Request, Response } from 'express';
import { prisma } from '../utils/prisma.js';
import { buildJobFilter } from '../utils/filters.js';
import { getPaginationParams, getPaginationResult } from '../utils/pagination.js';

export const JobController = {
    getJobs: async (req: Request, res: Response) => {
        try {
            const { page, limit, skip } = getPaginationParams(req.query);

            const where = buildJobFilter(req.query as any);

            // Fetch Jobs & Count
            const [jobs, total] = await Promise.all([
                prisma.job.findMany({
                    where,
                    skip,
                    take: limit,
                    orderBy: { scrapedAt: 'desc' }
                }),
                prisma.job.count({ where })
            ]);

            res.json({
                success: true,
                data: jobs,
                pagination: getPaginationResult(total, limit, page)
            });
        } catch (error) {
            console.error('Error fetching jobs:', error);
            res.status(500).json({ success: false, error: 'Failed to fetch jobs' });
        }
    }
};
