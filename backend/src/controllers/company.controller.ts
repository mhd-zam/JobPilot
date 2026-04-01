import { Request, Response } from 'express';
import { prisma } from '../utils/prisma.js';
import { CompanyScraper } from '../scrapers/company.scraper.js';

export class CompanyController {

    // Get all tracked companies
    static async getCompanies(req: Request, res: Response) {
        try {
            const companies = await prisma.company.findMany({
                orderBy: { name: 'asc' }
            });
            res.json(companies);
        } catch (error) {
            console.error('Error fetching companies:', error);
            res.status(500).json({ error: 'Failed to fetch companies' });
        }
    }

    // Get jobs for a specific company
    static async getCompanyJobs(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const jobs = await prisma.job.findMany({
                where: { companyId: id },
                orderBy: { scrapedAt: 'desc' }
            });
            res.json(jobs);
        } catch (error) {
            console.error('Error fetching company jobs:', error);
            res.status(500).json({ error: 'Failed to fetch company jobs' });
        }
    }

    // Trigger scraping for a single company
    static async scrapeTargetCompany(req: Request, res: Response) {
        const { id } = req.params;
        const { targetRoles } = req.body; // e.g., ["React", "Node.js"]

        if (!targetRoles || !Array.isArray(targetRoles) || targetRoles.length === 0) {
           return res.status(400).json({ error: 'targetRoles array is required' });
        }

        try {
            const company = await prisma.company.findUnique({ where: { id } });
            if (!company) {
                return res.status(404).json({ error: 'Company not found' });
            }

            if (!company.careersWebsite) {
                return res.status(400).json({ error: 'Company lacks a careers website' });
            }

            const result = await CompanyScraper.scrape(
                company.name,
                company.careersWebsite,
                targetRoles
            );

            if (!result.success) {
                return res.status(500).json({ error: 'Scraping failed', details: result.error });
            }

            // Save the found jobs
            const savedJobs = [];
            for (const job of (result.jobs || [])) {
                try {
                    const savedJob = await prisma.job.upsert({
                        where: {
                            title_company_applyUrl: {
                                title: job.title,
                                company: job.company,
                                applyUrl: job.applyUrl
                            }
                        },
                        update: {
                            location: job.location,
                            description: job.description,
                            scrapedAt: new Date()
                        },
                        create: {
                            title: job.title,
                            company: job.company,
                            companyId: company.id, // Linking to company correctly
                            location: job.location,
                            applyUrl: job.applyUrl,
                            source: job.source,
                            description: job.description,
                            scrapedAt: new Date()
                        }
                    });
                    savedJobs.push(savedJob);
                } catch (dbErr) {
                    console.warn(`Could not save job ${job.title}`, dbErr);
                }
            }

            res.json({
                message: 'Scraping complete',
                jobsFound: savedJobs.length,
                jobs: savedJobs
            });

        } catch (error) {
            console.error('Error in scrapeTargetCompany:', error);
            res.status(500).json({ error: 'Failed to scrape targeted company' });
        }
    }
}
