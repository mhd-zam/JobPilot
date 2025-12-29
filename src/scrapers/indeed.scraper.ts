import { Browser, Page } from 'playwright';
import { BrowserManager } from '../utils/browser.js';
import { randomDelay } from '../utils/delay.js';
import { Job, ScrapeResult } from '../utils/types.js';

export class IndeedScraper {
    private static BASE_URL = 'https://www.indeed.com/jobs?q=software+engineer&l=remote';

    static async scrape(): Promise<ScrapeResult> {
        let browser: Browser | null = null;
        let page: Page | null = null;
        const jobs: Job[] = [];

        try {
            browser = await BrowserManager.launch();
            const context = await BrowserManager.newContext(browser);
            page = await context.newPage();

            console.log(`Navigating to ${this.BASE_URL}...`);
            await page.goto(this.BASE_URL, { waitUntil: 'domcontentloaded' });
            await randomDelay(2000, 4000);

            // Handle potential popups/modals here if needed (e.g. sign in prompt)
            // Indeed often shows a google sign in or newsletter popup.
            // Basic strategy: just try to read the feed.

            const jobCards = page.locator('div.job_seen_beacon');
            const count = await jobCards.count();
            console.log(`Found ${count} job cards.`);

            // Limit to 10-15 jobs as requested
            const limit = Math.min(count, 15);

            for (let i = 0; i < limit; i++) {
                const card = jobCards.nth(i);

                try {
                    const titleLocator = card.locator('h2.jobTitle span').first();
                    const companyLocator = card.locator('span[data-testid="company-name"]');
                    const locationLocator = card.locator('div[data-testid="text-location"]');
                    const linkLocator = card.locator('h2.jobTitle a');

                    const title = await titleLocator.innerText();
                    const company = await companyLocator.innerText();
                    const location = await locationLocator.innerText();

                    let applyUrl = '';
                    const href = await linkLocator.getAttribute('href');
                    if (href) {
                        // Indeed links are often relative or redirect links
                        applyUrl = href.startsWith('http') ? href : `https://www.indeed.com${href}`;
                    }

                    jobs.push({
                        title,
                        company,
                        location,
                        applyUrl,
                        source: 'Indeed',
                        scrapedAt: new Date().toISOString(),
                    });

                } catch (err) {
                    console.warn(`Failed to scrape job card ${i}:`, err);
                    // Continue to next job
                }
            }

            return {
                success: true,
                count: jobs.length,
                jobs: jobs,
            };

        } catch (error: any) {
            console.error('Error scraping Indeed:', error);
            return {
                success: false,
                count: 0,
                error: error.message,
            };
        } finally {
            if (page) await page.close();
            // BrowserManager.close() // We might want to keep browser open for performance if scraping often, but for now we can rely on the manager or close it here.
            // For this phase, let's close it to be clean.
            await BrowserManager.close();
        }
    }
}
