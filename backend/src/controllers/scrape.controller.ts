import { Request, Response, NextFunction } from 'express';
import { IndeedScraper } from '../scrapers/indeed.scraper.js';
import { LinkedinScraper } from '../scrapers/linkedin.scraper.js';
import { JobService } from '../services/job.service.js';
import { AiService } from '../services/ai.service.js';
import { z } from 'zod';
import { logger } from '../utils/logger.js';

const scrapeLinkedinSchema = z.object({
    locations: z.array(z.string()).min(1, "At least one location is required"),
});

export class ScrapeController {
    private static jobService = new JobService();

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

            const body = scrapeLinkedinSchema.parse(req.body);
            const targetLocations = body.locations;

            const result = await LinkedinScraper.scrape(targetLocations);

            if (result.success && result.jobs && result.jobs.length > 0) {
                logger.info(`Scraped ${result.jobs.length} jobs. Enriched with AI...`);

                const aiService = new AiService();

                // Process in parallel (limited)
                const enrichedJobs = await Promise.all(result.jobs.map(async (job) => {
                    if (job.description) {
                        const metadata = await aiService.extractJobMetadata(job.description);
                        return { ...job, ...metadata };
                    }
                    return job;
                }));

                await ScrapeController.jobService.saveJobs(enrichedJobs);
            }

            res.json({ success: true, message: 'Scraping completed successfully.', count: result.jobs?.length || 0 });
        } catch (error) {
            next(error);
        }
    }
}
