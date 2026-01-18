import { Browser, Page } from 'playwright';
import { BrowserManager } from '../utils/browser.js';
import { randomDelay } from '../utils/delay.js';
import { Job, ScrapeResult } from '../utils/types.js';
import fs from 'fs-extra';
import path from 'path';

export class LinkedinScraper {
    private static BASE_URL = 'https://www.linkedin.com';
    private static SESSION_PATH = path.join(process.cwd(), 'src', 'storage', 'linkedin_session.json');

    static async scrape(locations: string[], keywords: string[]): Promise<ScrapeResult> {
        const email = process.env.LINKEDIN_EMAIL;
        const password = process.env.LINKEDIN_PASSWORD;

        if (!email || !password) {
            return { success: false, count: 0, error: 'LinkedIn credentials not found in .env' };
        }

        let browser: Browser | null = null;
        let page: Page | null = null;
        const allJobs: Job[] = [];
        const seenJobIds = new Set<string>();

        try {
            await fs.ensureDir(path.dirname(this.SESSION_PATH));

            browser = await BrowserManager.launch();

            let contextOptions: any = {
                viewport: { width: 1400, height: 900 },
                userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            };

            if (await fs.pathExists(this.SESSION_PATH)) {
                contextOptions.storageState = this.SESSION_PATH;
            }

            const context = await BrowserManager.newContext(browser, contextOptions);
            page = await context.newPage();

            // --- LOGIN CHECK ---

            await page.goto(`${this.BASE_URL}/feed`, { waitUntil: 'domcontentloaded' });
            await randomDelay(2000, 3000);

            const isLoggedIn = await page.isVisible('.global-nav__me-photo, #global-nav-typeahead');

            if (!isLoggedIn) {
                await page.goto(`${this.BASE_URL}/login`);
                await randomDelay(1000, 2000);

                if (await page.isVisible('#username')) {
                    await page.fill('#username', email);
                    await randomDelay(500, 1000);
                    await page.fill('#password', password);
                    await randomDelay(500, 1500);
                    await page.click('button[type="submit"]');
                    await page.waitForNavigation({ waitUntil: 'domcontentloaded' });
                    await randomDelay(2000, 4000);

                    await context.storageState({ path: this.SESSION_PATH });
                }
            } else {
                console.log('Session is valid.');
            }

            await page.goto(`${this.BASE_URL}/jobs/search/`, { waitUntil: 'domcontentloaded' });
            await randomDelay(2000, 3000);

            // Combine locations and keywords for search permutations
            // Limit to a reasonable number of combinations to avoid ban/timeout
            const searchPermutations: { location: string, keyword: string }[] = [];

            // Prioritize keywords (roles/skills)
            const topKeywords = keywords.slice(0, 3); // Take top 3 keywords
            const topLocations = locations.slice(0, 3); // Take top 3 locations

            // If no keywords, just search locations (empty keyword)
            if (topKeywords.length === 0) {
                topLocations.forEach(loc => searchPermutations.push({ location: loc, keyword: '' }));
            } else {
                topLocations.forEach(loc => {
                    topKeywords.forEach(kw => {
                        searchPermutations.push({ location: loc, keyword: kw });
                    });
                });
            }

            for (const { location, keyword } of searchPermutations) {
                console.log(`Scraping for "${keyword}" in "${location}"`);

                // --- APPLY FILTERS ---
                try {
                    // 0. Keyword (if present)
                    const keywordInputSelector = 'input[class*="jobs-search-box__keyboard-text-input"]';
                    // Sometimes the selector is different on /jobs/search/
                    // Try waiting for either desktop nav search or the jobs specific search input
                    // We need to target the main jobs search input, not global nav

                    const keywordInput = page.locator(keywordInputSelector).first(); // Simplified selector targeting
                    if (await keywordInput.isVisible()) {
                        await keywordInput.click();
                        await randomDelay(500, 1000);
                        await keywordInput.fill(''); // Clear
                        if (keyword) {
                            await keywordInput.type(keyword, { delay: 100 });
                        }
                        await randomDelay(500, 1000);
                    }

                    // 1. Location
                    const locationInputSelector = 'input[aria-label="City, state, or zip code"]';
                    await page.waitForSelector(locationInputSelector, { timeout: 5000 });

                    await page.click(locationInputSelector);
                    await randomDelay(500, 1000);

                    // Clear input
                    try {
                        const clearBtn = await page.locator('button.jobs-search-box__clear-location-input, button[aria-label="Clear search location"]').first();
                        if (await clearBtn.isVisible()) {
                            await clearBtn.click();
                            await randomDelay(500, 1000);
                        }
                    } catch (e) {
                        /* ignore */
                    }

                    await page.fill(locationInputSelector, '');
                    await page.type(locationInputSelector, location, { delay: 150 });
                    await randomDelay(1000, 1500);
                    await page.press(locationInputSelector, 'Enter');

                    await page.waitForLoadState('domcontentloaded');
                    await randomDelay(2000, 4000);

                    // 2. Date Posted -> Past 24 hours
                    const dateFilterBtn = page.locator('button#searchFilter_timePostedRange, button[aria-label="Date posted filter"]').first();
                    if (await dateFilterBtn.isVisible()) {
                        await dateFilterBtn.click();
                        await randomDelay(1000, 2000);

                        const past24hInput = page.locator('input[value="r86400"], label[for="timePostedRange-r86400"]').first();
                        if (await past24hInput.isVisible()) {
                            await past24hInput.click({ force: true });
                            await randomDelay(500, 1000);

                            // Apply
                            const showResultsBtn = page.locator('div[id*="timePostedRange"] button[data-control-name="filter_show_results"]').first();
                            const applyBtn = page.locator('button[aria-label^="Apply current filter"], button.jobs-search-box__submit-button--connected').first();

                            if (await showResultsBtn.isVisible()) {
                                await showResultsBtn.click();
                            } else if (await applyBtn.isVisible()) {
                                await applyBtn.click();
                            } else {
                                await page.keyboard.press('Enter');
                            }

                            await randomDelay(2500, 3500);
                            await page.waitForLoadState('domcontentloaded');
                        }
                    }

                } catch (e) {
                    console.error('Error applying filters:', e);
                }

                // --- SCRAPE ---
                try {
                    await page.waitForSelector('.scaffold-layout__list-item, .jobs-search-results__list-item, .job-card-container', { timeout: 10000 });
                } catch (e) {
                    console.warn('Timeout waiting for job list selector...');
                }

                // Identify scrollable container logic (same as before)

                let listContainer: any = null;
                try {
                    const cardSelector = '.job-card-container, .scaffold-layout__list-item';
                    await page.waitForSelector(cardSelector, { timeout: 5000 });
                    if (await page.locator(cardSelector).first().isVisible()) {
                        const handle = await page.evaluateHandle((selector) => {
                            const card = document.querySelector(selector);
                            if (!card) return null;
                            let curr = card.parentElement;
                            while (curr && curr !== document.body) {
                                const style = window.getComputedStyle(curr);
                                if (style.overflowY === 'auto' || style.overflowY === 'scroll') return curr;
                                curr = curr.parentElement;
                            }
                            return null;
                        }, cardSelector);
                        if (handle.asElement()) listContainer = handle;
                    }
                } catch (e) { /* ignore */ }

                const scrollSteps = 5;
                if (listContainer) {
                    for (let i = 0; i < scrollSteps; i++) {
                        await listContainer.evaluate((node: HTMLElement) => { node.scrollTop = node.scrollHeight; });
                        await randomDelay(1500, 2500);
                    }
                } else {
                    for (let i = 0; i < scrollSteps; i++) {
                        await page.evaluate(() => window.scrollBy(0, window.innerHeight));
                        await randomDelay(1500, 2500);
                    }
                }

                const selectors = ['.scaffold-layout__list-item', '.jobs-search-results__list-item', '.job-card-container'];
                let bestSelector = selectors[0];
                let maxCount = 0;
                for (const sel of selectors) {
                    const c = await page.locator(sel).count();
                    if (c > maxCount) { maxCount = c; bestSelector = sel; }
                }

                let jobCards = page.locator(bestSelector);
                let count = await jobCards.count();

                const limit = Math.min(count, 50);

                for (let i = 0; i < limit; i++) {
                    const card = jobCards.nth(i);
                    try {
                        await card.scrollIntoViewIfNeeded();
                        await card.click({ position: { x: 20, y: 20 }, force: true });

                        try {
                            await page.waitForSelector('#job-details', { timeout: 3000, state: 'visible' });
                        } catch (e) {
                            await card.click({ force: true });
                            await randomDelay(1000, 2000);
                        }

                        let description = '';
                        try {
                            if (await page.locator('#job-details').count() > 0) {
                                description = await page.locator('#job-details').innerText();
                            }
                        } catch (e) { /* ignore */ }

                        let postedAt = '';
                        try {
                            const headerText = await page.locator('.job-details-jobs-unified-top-card, .jobs-unified-top-card, .jobs-search__job-details--wrapper').first().innerText().catch(() => '');
                            const dateMatch = headerText.match(/(\d+\s+(?:minute|hour|day|week|month)s?\s+ago)/i);
                            if (dateMatch) postedAt = dateMatch[1];
                        } catch (e) { /* ignore */ }

                        const titleEl = card.locator('.job-card-list__title--link, .artdeco-entity-lockup__title a').first();
                        const companyEl = card.locator('.artdeco-entity-lockup__subtitle, .job-card-container__company-name').first();
                        const locationEl = card.locator('.job-card-container__metadata-wrapper li, .job-card-container__metadata-item').first();

                        const titleRaw = await titleEl.innerText().catch(() => 'Unknown Title');
                        const companyRaw = await companyEl.innerText().catch(() => 'Unknown Company');
                        const locationRaw = await locationEl.innerText().catch(() => 'Unknown Location');
                        const title = titleRaw.trim().split('\n')[0];
                        const company = companyRaw.trim().split('\n')[0];
                        // Variable location is shadowing the location method parameter. Renaming scraped value.
                        const locationScraped = locationRaw.trim().split('\n')[0];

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

                            allJobs.push({
                                title,
                                company,
                                location: locationScraped,
                                applyUrl,
                                source: 'LinkedIn',
                                description,
                                postedAt,
                                scrapedAt: new Date().toISOString(),
                            });
                        }
                    } catch (err) {
                        console.warn(`Error scraping LinkedIn job ${i}`, err);
                    }
                }

            }

            return {
                success: true,
                count: allJobs.length,
                jobs: allJobs,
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
