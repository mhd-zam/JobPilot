export interface JobFilterParams {
    keyword?: string;
    location?: string;
    source?: string;
    dateRange?: string;
}

export const buildJobFilter = (params: JobFilterParams) => {
    const { keyword, location, source, dateRange } = params;
    const where: any = {};

    // Keyword Filter (Title or Company)
    if (keyword) {
        where.OR = [
            { title: { contains: keyword, mode: 'insensitive' } },
            { company: { contains: keyword, mode: 'insensitive' } }
        ];
    }

    // Location Filter
    if (location) {
        where.location = { contains: location, mode: 'insensitive' };
    }

    // Source Filter
    if (source && source !== 'all') {
        where.source = { equals: source, mode: 'insensitive' };
    }

    // Date Range Filter
    if (dateRange && dateRange !== 'all') {
        const now = new Date();
        let dateThreshold = new Date();

        if (dateRange === '24h') dateThreshold.setHours(now.getHours() - 24);
        if (dateRange === '7d') dateThreshold.setDate(now.getDate() - 7);
        if (dateRange === '30d') dateThreshold.setDate(now.getDate() - 30);

        where.scrapedAt = { gte: dateThreshold };
    }

    return where;
};
