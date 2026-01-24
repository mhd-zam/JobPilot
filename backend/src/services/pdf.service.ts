import { chromium, Browser } from 'playwright';

export type TemplateType = 'classic' | 'modern' | 'minimalist';

interface StoredContent {
    content: string;
    template: TemplateType;
    createdAt: Date;
}

export class PdfService {
    private browser: Browser | null = null;

    // In-memory storage for PDF content (expires after 5 minutes)
    private contentStore: Map<string, StoredContent> = new Map();
    private readonly CONTENT_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

    /**
     * Store content temporarily and return a token
     */
    storeContent(content: string, template: TemplateType): string {
        // Clean up expired content
        this.cleanupExpiredContent();

        // Generate unique token
        const token = this.generateToken();

        this.contentStore.set(token, {
            content,
            template,
            createdAt: new Date()
        });

        return token;
    }

    /**
     * Get stored content by token
     */
    getContent(token: string): StoredContent | null {
        const stored = this.contentStore.get(token);
        if (!stored) return null;

        // Check if expired
        const age = Date.now() - stored.createdAt.getTime();
        if (age > this.CONTENT_EXPIRY_MS) {
            this.contentStore.delete(token);
            return null;
        }

        return stored;
    }

    /**
     * Delete content after PDF generation
     */
    deleteContent(token: string): void {
        this.contentStore.delete(token);
    }

    /**
     * Generate PDF by navigating to frontend render route
     */
    async generateResumePdf(
        content: string,
        template: TemplateType = 'classic',
        frontendUrl: string = 'http://frontend:3000'
    ): Promise<Buffer> {
        try {
            // Store content and get token
            const token = this.storeContent(content, template);

            // Launch browser if not already running
            if (!this.browser) {
                this.browser = await chromium.launch({
                    headless: true,
                    args: ['--no-sandbox', '--disable-setuid-sandbox'],
                });
            }

            const page = await this.browser.newPage();

            // Navigate to frontend render route
            const renderUrl = `${frontendUrl}/pdf-render?token=${token}`;
            console.log(`Navigating to: ${renderUrl}`);

            await page.goto(renderUrl, {
                waitUntil: 'networkidle',
                timeout: 30000
            });

            // Wait for content to render (check for loading state to disappear)
            await page.waitForFunction(() => {
                const loading = document.body.innerText.includes('Loading...');
                const error = document.body.innerText.includes('Failed to load');
                return !loading && !error;
            }, { timeout: 10000 }).catch(() => {
                console.warn('Timeout waiting for content, proceeding anyway');
            });

            // Small delay to ensure React has fully rendered
            await page.waitForTimeout(500);

            // Generate PDF
            const pdfBuffer = await page.pdf({
                format: 'A4',
                margin: {
                    top: '0mm',
                    right: '0mm',
                    bottom: '0mm',
                    left: '0mm',
                },
                printBackground: true,
            });

            await page.close();

            // Clean up stored content
            this.deleteContent(token);

            return Buffer.from(pdfBuffer);
        } catch (error) {
            console.error('PDF Generation Error:', error);
            throw new Error('Failed to generate PDF');
        }
    }

    /**
     * Generate a random token
     */
    private generateToken(): string {
        return `pdf_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    }

    /**
     * Clean up expired content
     */
    private cleanupExpiredContent(): void {
        const now = Date.now();
        for (const [token, stored] of this.contentStore.entries()) {
            if (now - stored.createdAt.getTime() > this.CONTENT_EXPIRY_MS) {
                this.contentStore.delete(token);
            }
        }
    }

    /**
     * Cleanup browser instance
     */
    async close(): Promise<void> {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
        }
    }
}

// Export singleton instance
export const pdfService = new PdfService();
