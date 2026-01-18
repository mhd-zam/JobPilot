import { chromium, Browser, BrowserContext, Page } from 'playwright';

export class BrowserManager {
    private static browser: Browser | null = null;

    static async launch(): Promise<Browser> {
        if (!this.browser) {
            this.browser = await chromium.launch({
                headless: process.env.HEADLESS !== 'false',
                args: ['--no-sandbox', '--disable-setuid-sandbox'],
            });
        }
        return this.browser;
    }

    static async newContext(browser: Browser, options: any = {}): Promise<BrowserContext> {
        return await browser.newContext({
            viewport: { width: 1920, height: 1080 },
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            ...options,
        });
    }

    static async close(): Promise<void> {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
        }
    }
}
