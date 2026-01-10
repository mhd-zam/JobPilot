export interface Job {
    id: string;
    title: string;
    company: string;
    location: string;
    applyUrl: string;
    source: string;
    postedAt: string | null;
    description: string | null;
    scrapedAt: string; // ISO string
    createdAt: string;
    updatedAt: string;
}
