import { Browser, Page } from 'playwright';
import { BrowserManager } from '../utils/browser.js';
import { randomDelay } from '../utils/delay.js';
import { Job, ScrapeResult } from '../utils/types.js';
import fs from 'fs-extra';
import path from 'path';

export class LinkedinScraper {
    private static BASE_URL = 'https://www.linkedin.com';
    private static SESSION_PATH = path.join(process.cwd(), 'src', 'storage', 'linkedin_session.json');

    static async scrape(searchUrl: string): Promise<ScrapeResult> {
        const email = process.env.LINKEDIN_EMAIL;
        const password = process.env.LINKEDIN_PASSWORD;

        if (!email || !password) {
            return { success: false, count: 0, error: 'LinkedIn credentials not found in .env' };
        }

        let browser: Browser | null = null;
        let page: Page | null = null;
        const jobs: Job[] = [];

        try {
            await fs.ensureDir(path.dirname(this.SESSION_PATH));

            browser = await BrowserManager.launch();

            let contextOptions: any = {
                viewport: { width: 1400, height: 900 },
                userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            };

            if (await fs.pathExists(this.SESSION_PATH)) {
                console.log('Found existing session file, loading...');
                contextOptions.storageState = this.SESSION_PATH;
            }

            const context = await BrowserManager.newContext(browser, contextOptions);
            page = await context.newPage();

            // --- LOGIN CHECK ---
            console.log('Navigating to LinkedIn...');
            await page.goto(`${this.BASE_URL}/feed`, { waitUntil: 'domcontentloaded' });
            await randomDelay(2000, 3000);

            const isLoggedIn = await page.isVisible('.global-nav__me-photo, #global-nav-typeahead');

            if (!isLoggedIn) {
                console.log('Session expired or not found. Logging in...');
                await page.goto(`${this.BASE_URL}/login`);
                await randomDelay(1000, 2000);

                if (await page.isVisible('#username')) {
                    await page.fill('#username', email);
                    await randomDelay(500, 1000);
                    await page.fill('#password', password);
                    await randomDelay(500, 1500);
                    await page.click('button[type="submit"]');

                    console.log('Submitted credentials. Waiting for navigation...');
                    await page.waitForNavigation({ waitUntil: 'domcontentloaded' });
                    await randomDelay(2000, 4000);

                    console.log('Saving new session state...');
                    await context.storageState({ path: this.SESSION_PATH });
                }
            } else {
                console.log('Session is valid.');
            }

            // --- NAVIGATE TO SEARCH ---
            console.log(`Navigating to Search URL: ${searchUrl}`);
            await page.goto(searchUrl, { waitUntil: 'domcontentloaded' });
            await randomDelay(3000, 5000);

            // --- SCRAPE & SCROLL ---
            try {
                await page.waitForSelector('.scaffold-layout__list-item, .jobs-search-results__list-item, .job-card-container', { timeout: 10000 });
            } catch (e) {
                console.warn('Timeout waiting for job list selector, trying fallback or proceeding...');
            }

            // Identify scrollable container using robust ancestor detection
            console.log('Identifying scrollable container...');

            let listContainer: any = null;

            // Method: Find a job card and walk up to find the scrollable parent
            try {
                // Wait briefly for cards to be visible
                const cardSelector = '.job-card-container, .scaffold-layout__list-item';
                await page.waitForSelector(cardSelector, { timeout: 5000 });

                if (await page.locator(cardSelector).first().isVisible()) {
                    const handle = await page.evaluateHandle((selector) => {
                        const card = document.querySelector(selector);
                        if (!card) return null;

                        let curr = card.parentElement;
                        while (curr && curr !== document.body) {
                            const style = window.getComputedStyle(curr);
                            if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
                                return curr;
                            }
                            curr = curr.parentElement;
                        }
                        return null; // Fallback
                    }, cardSelector);

                    if (handle.asElement()) {
                        listContainer = handle;
                        console.log('Found scrollable container via DOM traversal.');
                    }
                }
            } catch (e) {
                console.log('Error detecting scroll container via DOM, falling back to window scroll.');
            }

            console.log('Scrolling to load jobs...');
            const scrollSteps = 5;

            if (listContainer) {
                for (let i = 0; i < scrollSteps; i++) {
                    await listContainer.evaluate((node: HTMLElement) => {
                        node.scrollTop = node.scrollHeight;
                    });
                    await randomDelay(1500, 2500); // Longer wait for lazy load
                }
            } else {
                console.log('Using Window Scroll Fallback');
                for (let i = 0; i < scrollSteps; i++) {
                    await page.evaluate(() => window.scrollBy(0, window.innerHeight));
                    await randomDelay(1500, 2500);
                }
            }

            // Collect all jobs
            const selectors = [
                '.scaffold-layout__list-item',
                '.jobs-search-results__list-item',
                '.job-card-container'
            ];

            // Use the selector that returns the most results
            let bestSelector = selectors[0];
            let maxCount = 0;

            for (const sel of selectors) {
                const c = await page.locator(sel).count();
                if (c > maxCount) {
                    maxCount = c;
                    bestSelector = sel;
                }
            }

            let jobCards = page.locator(bestSelector);
            let count = await jobCards.count();

            console.log(`Found ${count} job cards using selector: ${bestSelector}`);

            // Increased limit to capture more jobs
            const limit = Math.min(count, 50);


            console.log(`Processing ${limit} jobs`);

            for (let i = 0; i < limit; i++) {
                const card = jobCards.nth(i);
                try {
                    // --- Interaction: Load Details ---
                    await card.scrollIntoViewIfNeeded();

                    // Click the card to load details in the side panel
                    // Using a gentle click or force if needed
                    await card.click({ position: { x: 20, y: 20 }, force: true });

                    // Wait for the details pane to load
                    // The #job-details element is the container for the job description
                    try {
                        await page.waitForSelector('#job-details', { timeout: 3000, state: 'visible' });
                    } catch (e) {
                        // Retry click
                        console.log(`[Job ${i}] Retry click...`);
                        await card.click({ force: true });
                        await randomDelay(1000, 2000);
                    }

                    // --- Scrape Details (Right Pane) ---
                    // 1. Description
                    let description = '';
                    try {
                        if (await page.locator('#job-details').count() > 0) {
                            description = await page.locator('#job-details').innerText();
                        }
                    } catch (e) {
                        console.warn(`[Job ${i}] Failed to scrape description:`, e);
                    }

                    // 2. Posted Date
                    let postedAt = '';
                    try {
                        // Look for posted date in the details header area
                        // Selectors vary, but identifying text "ago" is robust
                        const headerText = await page.locator('.job-details-jobs-unified-top-card, .jobs-unified-top-card, .jobs-search__job-details--wrapper').first().innerText().catch(() => '');
                        const dateMatch = headerText.match(/(\d+\s+(?:minute|hour|day|week|month)s?\s+ago)/i);
                        if (dateMatch) {
                            postedAt = dateMatch[1];
                        }
                    } catch (e) { /* ignore */ }


                    const titleEl = card.locator('.job-card-list__title--link, .artdeco-entity-lockup__title a').first();
                    const companyEl = card.locator('.artdeco-entity-lockup__subtitle, .job-card-container__company-name').first();
                    const locationEl = card.locator('.job-card-container__metadata-wrapper li, .job-card-container__metadata-item').first();

                    const titleRaw = await titleEl.innerText().catch(() => 'Unknown Title');
                    const companyRaw = await companyEl.innerText().catch(() => 'Unknown Company');
                    const locationRaw = await locationEl.innerText().catch(() => 'Unknown Location');

                    console.log(`[Job ${i}] Raw Data:`, { titleRaw, companyRaw, locationRaw });

                    const title = titleRaw.trim().split('\n')[0];
                    const company = companyRaw.trim().split('\n')[0];
                    const location = locationRaw.trim().split('\n')[0];

                    let applyUrl = '';
                    const href = await titleEl.getAttribute('href');
                    if (href) {
                        applyUrl = href.startsWith('http') ? href : `https://www.linkedin.com${href}`;
                        try {
                            const urlObj = new URL(applyUrl);
                            applyUrl = urlObj.origin + urlObj.pathname;
                        } catch (e) { /* ignore */ }
                    }

                    if (title !== 'Unknown Title') {
                        console.log(`[Job ${i}] Processed: ${title} @ ${company}`);
                        jobs.push({
                            title,
                            company,
                            location,
                            applyUrl,
                            source: 'LinkedIn',
                            description,
                            postedAt,
                            scrapedAt: new Date().toISOString(),
                        });
                    } else {
                        console.warn(`[Job ${i}] Skipped due to unknown title`);
                    }
                } catch (err) {
                    console.warn(`Error scraping LinkedIn job ${i}`, err);
                }
            }

            return {
                success: true,
                count: jobs.length,
                jobs: jobs,
            };

        } catch (error: any) {
            console.error('LinkedIn Scraper Error:', error);
            return {
                success: false,
                count: 0,
                error: error.message,
            };
        } finally {
            if (page) await page.close();
            await BrowserManager.close();
        }
    }
}
