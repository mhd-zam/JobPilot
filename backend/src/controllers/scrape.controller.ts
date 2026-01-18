import { Request, Response, NextFunction } from 'express';
import { IndeedScraper } from '../scrapers/indeed.scraper.js';
import { LinkedinScraper } from '../scrapers/linkedin.scraper.js';
import { JobService } from '../services/job.service.js';
import { z } from 'zod';
import { logger } from '../utils/logger.js';
import { UserRepository } from '../repositories/user.repository.js';
import { AuthRequest } from '../middleware/auth.middleware.js';

const scrapeLinkedinSchema = z.object({
    locations: z.array(z.string()).min(1, "At least one location is required"),
});

export class ScrapeController {
    private static jobService = new JobService();
    private static userRepository = new UserRepository();

    static async scrapeIndeed(req: Request, res: Response, next: NextFunction) {
        try {
            logger.info('Received scrape request for Indeed.');
            const result = await IndeedScraper.scrape();

            if (result.success && result.jobs && result.jobs.length > 0) {
                await ScrapeController.jobService.saveJobs(result.jobs);
            }

            res.status(result.success ? 200 : 500).json(result);
        } catch (error) {
            next(error);
        }
    }

    static async scrapeLinkedin(req: Request, res: Response, next: NextFunction) {
        try {
            logger.info('Received scrape request for LinkedIn.');

            const userId = (req as AuthRequest).user?.userId;
            if (!userId) {
                res.status(401).json({ success: false, message: 'Unauthorized' });
                return;
            }

            const user = await ScrapeController.userRepository.findById(userId);
            if (!user) {
                res.status(404).json({ success: false, message: 'User not found' });
                return;
            }

            // Prioritize user preferences
            const locations = user.preferredLocations && user.preferredLocations.length > 0
                ? user.preferredLocations
                : scrapeLinkedinSchema.parse(req.body).locations;

            // Construct keywords from roles and skills
            // We want to search for roles specifically, maybe skills as secondary or combined?
            // Let's treat roles as the primary search keywords. Skills might be too granular for top-level search
            // but we can add them to the keywords list.
            const keywords = [
                ...(user.preferredRoles || []),
                ...(user.skills || [])
            ];

            if (keywords.length === 0) {
                // Fallback if no profile data? Maybe just search "Software Engineer" or require body keywords?
                // For now, let's allow empty keywords which falls back to just location search in the scraper
            }

            logger.info(`Scraping for user ${user.email} with locations: ${locations.join(', ')} and keywords: ${keywords.join(', ')}`);

            const result = await LinkedinScraper.scrape(locations, keywords);

            if (result.success && result.jobs && result.jobs.length > 0) {
                logger.info(`Scraped ${result.jobs.length} jobs. Saving to database...`);
                await ScrapeController.jobService.saveJobs(result.jobs);
            }

            res.json({ success: true, message: 'Scraping completed successfully.', count: result.jobs?.length || 0 });
        } catch (error) {
            next(error);
        }
    }
}
