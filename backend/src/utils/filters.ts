export interface JobFilterParams {
    keyword?: string;
    location?: string;
    source?: string;
    dateRange?: string;
    preferredRoles?: string[];
    userSkills?: string[];
}

/**
 * Extracts meaningful keywords from preferred roles.
 * e.g., "Full Stack Developer" -> ["Full", "Stack", "Developer"]
 * Filters out common filler words.
 */
const extractKeywords = (roles: string[]): string[] => {
    const stopWords = new Set([
        'a', 'an', 'the', 'and', 'or', 'of', 'in', 'at', 'to', 'for', 'with',
        'on', 'by', 'as', 'level', 'mid', 'mid-level', 'senior', 'junior', 'entry',
        'i', 'ii', 'iii', 'iv', 'v'
    ]);

    const keywords = new Set<string>();

    for (const role of roles) {
        // Split by spaces and special characters
        const words = role.toLowerCase().split(/[\s\-\/\(\)]+/);

        for (const word of words) {
            // Only keep meaningful words (3+ chars, not a stop word)
            if (word.length >= 3 && !stopWords.has(word)) {
                keywords.add(word);
            }
        }
    }

    return Array.from(keywords);
};

export const buildJobFilter = (params: JobFilterParams) => {
    const { keyword, location, source, dateRange, preferredRoles, userSkills } = params;
    const where: any = {};

    // Build title/role filter
    if (keyword) {
        // User explicitly searched for something - filter by keyword in title, company, or description
        where.OR = [
            { title: { contains: keyword, mode: 'insensitive' } },
            { company: { contains: keyword, mode: 'insensitive' } },
            { description: { contains: keyword, mode: 'insensitive' } }
        ];
    } else if (preferredRoles && preferredRoles.length > 0) {
        // Extract meaningful keywords from preferred roles
        const keywords = extractKeywords(preferredRoles);

        if (keywords.length > 0) {
            // Match jobs where title OR description OR skills contain any of the extracted keywords
            const keywordConditions: any[] = [];

            for (const kw of keywords) {
                // Title match - most important
                keywordConditions.push({ title: { contains: kw, mode: 'insensitive' } });

                // Skills array match - if job has skills field
                keywordConditions.push({
                    skills: { has: kw }
                });
            }

            // Also add the full role names as title matches (for exact role matches)
            for (const role of preferredRoles) {
                keywordConditions.push({ title: { contains: role, mode: 'insensitive' } });
            }

            // Add user's skills for matching if available
            if (userSkills && userSkills.length > 0) {
                for (const skill of userSkills.slice(0, 10)) { // Limit to top 10 skills
                    keywordConditions.push({ title: { contains: skill, mode: 'insensitive' } });
                    keywordConditions.push({ skills: { has: skill } });
                }
            }

            where.OR = keywordConditions;
        }
    }
    // If neither keyword nor preferredRoles provided, no title filter = all jobs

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
