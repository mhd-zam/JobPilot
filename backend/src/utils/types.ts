export interface Job {
    title: string;
    company: string;
    location: string;
    applyUrl: string;
    source: string;
    postedAt?: string;
    description?: string;
    scrapedAt: string;
}

export interface ScrapeResult {
    success: boolean;
    count: number;
    jobs?: Job[];
    error?: string;
}
