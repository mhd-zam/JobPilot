export const getPaginationParams = (query: any, defaultLimit = 10) => {
    const page = Math.max(1, parseInt(query.page as string) || 1);
    const limit = Math.max(1, parseInt(query.limit as string) || defaultLimit);
    const skip = (page - 1) * limit;

    return { page, limit, skip };
};

export const getPaginationResult = (total: number, limit: number, page: number) => {
    const totalPages = Math.ceil(total / limit);
    const hasMore = page < totalPages;

    return {
        page,
        limit,
        total,
        totalPages,
        hasMore
    };
};
