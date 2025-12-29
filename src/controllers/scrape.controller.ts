import { Request, Response } from 'express';
import { IndeedScraper } from '../scrapers/indeed.scraper.js';
import { LinkedinScraper } from '../scrapers/linkedin.scraper.js';
import fs from 'fs-extra';
import path from 'path';
import { Job } from '../utils/types.js';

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
            const { url } = req.body;

            const targetUrl = url || 'https://www.linkedin.com/jobs/search/?currentJobId=4328768936&f_TPR=r604800&geoId=91000001&keywords=web%20developer&location=Middle%20East&origin=JOB_SEARCH_PAGE_JOB_FILTER&originalSubdomain=in&refresh=true';

            const result = await LinkedinScraper.scrape(targetUrl);

            if (result.success && result.jobs) {
                await ScrapeController.saveJobs(result.jobs);
            }

            res.status(result.success ? 200 : 500).json(result);
        } catch (error: any) {
            res.status(500).json({ success: false, error: error.message });
        }
    }

    private static async saveJobs(newJobs: Job[]) {
        try {
            await fs.ensureFile(this.STORAGE_FILE);

            let existingJobs: Job[] = [];
            try {
                existingJobs = await fs.readJSON(this.STORAGE_FILE);
            } catch (err) {
                existingJobs = [];
            }

            const updatedJobs = [...existingJobs, ...newJobs];
            await fs.writeJSON(this.STORAGE_FILE, updatedJobs, { spaces: 2 });
            console.log(`Saved ${newJobs.length} jobs to storage.`);
        } catch (err) {
            console.error('Error saving jobs to file:', err);
        }
    }
}
