import { Request, Response } from 'express';
import { IndeedScraper } from '../scrapers/indeed.scraper.js';
import { LinkedinScraper } from '../scrapers/linkedin.scraper.js';
import fs from 'fs-extra';
import path from 'path';
import { Job } from '../utils/types.js';
import { prisma } from '../utils/prisma.js';


export class ScrapeController {
    private static STORAGE_FILE = path.join(process.cwd(), 'src', 'storage', 'jobs.json');

    static async scrapeIndeed(req: Request, res: Response) {
        try {
            console.log('Received scrape request for Indeed.');
            const result = await IndeedScraper.scrape();

            if (result.success && result.jobs) {
                await ScrapeController.saveJobs(result.jobs);
            }

            res.status(result.success ? 200 : 500).json(result);
        } catch (error: any) {
            res.status(500).json({ success: false, error: error.message });
        }
    }

    static async scrapeLinkedin(req: Request, res: Response) {
        try {
            console.log('Received scrape request for LinkedIn.');
            const { locations } = req.body;

            // Default locations if not provided
            const targetLocations = locations;

            const result = await LinkedinScraper.scrape(targetLocations);

            if (result.success && result.jobs) {
                console.log(`Scraped ${result.jobs.length} jobs for ${targetLocations.join(', ')}.`);

                await ScrapeController.saveJobs(result.jobs);
            }

            res.json({ success: true, message: 'Scraping completed successfully.' });
        } catch (error: any) {
            res.status(500).json({ success: false, error: error.message });
        }
    }

    private static async saveJobs(newJobs: Job[]) {
        try {
            const results = await Promise.all(
                newJobs.map(job =>
                    prisma.job.upsert({
                        where: {
                            title_company_applyUrl: {
                                title: job.title,
                                company: job.company,
                                applyUrl: job.applyUrl,
                            },
                        },
                        update: {}, // do nothing if duplicate
                        create: {
                            title: job.title,
                            company: job.company,
                            location: job.location,
                            applyUrl: job.applyUrl,
                            source: job.source,
                            postedAt: job.postedAt ?? null,
                            description: job.description ?? null,
                            scrapedAt: new Date(job.scrapedAt),
                        },
                    })
                )
            );

            console.log(
                `Database operation complete: ${results.length} jobs processed (duplicates skipped automatically).`
            );
        } catch (err) {
            console.error("Error saving jobs:", err);
            throw err;
        }
    }

}
