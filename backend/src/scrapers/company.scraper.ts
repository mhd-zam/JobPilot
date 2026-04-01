import { Browser, Page } from 'playwright';
import { BrowserManager } from '../utils/browser.js';
import { randomDelay } from '../utils/delay.js';
import { Job, ScrapeResult } from '../utils/types.js';
import { AiService } from '../services/ai.service.js';

const aiService = new AiService();

export class CompanyScraper {
    static async scrape(
        companyName: string,
        companyUrl: string,
        targetRoles: string[]
    ): Promise<ScrapeResult> {
        if (!companyUrl) {
            return { success: false, count: 0, error: 'No careers website provided' };
        }

        let url = companyUrl;
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            url = 'https://' + url;
        }

        let browser: Browser | null = null;
        let page: Page | null = null;
        const allJobs: Job[] = [];

        try {
            browser = await BrowserManager.launch();
            const context = await BrowserManager.newContext(browser, {
                viewport: { width: 1400, height: 900 },
                userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            });

            page = await context.newPage();
            
            console.log(`Navigating to ${url}...`);
            await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
            await randomDelay(3000, 5000);

            // Attempt to scroll to load dynamic content
            await page.evaluate(() => window.scrollBy(0, window.innerHeight));
            await randomDelay(1000, 2000);
            await page.evaluate(() => window.scrollBy(0, window.innerHeight));
            await randomDelay(1000, 2000);

            // Extract page text and links
            const pageData = await page.evaluate(() => {
                const links = Array.from(document.querySelectorAll('a'))
                    .map(a => {
                        const text = a.innerText.trim() || a.textContent?.trim() || '';
                        return { text, href: a.href };
                    })
                    .filter(a => a.text.length > 0 && a.href.startsWith('http'));
                
                // Get main text content
                const textContent = document.body.innerText.replace(/\n\s*\n/g, '\n');
                return { links, textContent };
            });

            // Format for AI
            let aiInputContent = `PAGE TEXT:\n${pageData.textContent}\n\n`;
            aiInputContent += `LINKS FOUND ON PAGE:\n`;
            pageData.links.forEach(l => {
                // Shorten link output
                if(l.text.length > 3) {
                   aiInputContent += `[${l.text.substring(0, 100)}](${l.href})\n`;
                }
            });

            console.log(`Extracted ~${aiInputContent.length} characters of text/links. Analyzing with Gemini...`);

            // Use AI to extract jobs matching target roles
            const rawJobs = await aiService.extractTargetedJobs(aiInputContent, url, targetRoles);

            for (const rj of rawJobs) {
                if (rj.title && rj.applyUrl) {
                    allJobs.push({
                        title: rj.title,
                        company: companyName,
                        location: rj.location || 'Remote/Not specified',
                        applyUrl: rj.applyUrl,
                        source: companyName + ' Careers Page',
                        description: rj.description || '',
                        postedAt: '',
                        scrapedAt: new Date().toISOString(),
                    });
                }
            }

            return {
                success: true,
                count: allJobs.length,
                jobs: allJobs,
            };

        } catch (error: any) {
            console.error('Company Scraper Error:', error);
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
