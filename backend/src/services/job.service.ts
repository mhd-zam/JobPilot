
import { JobRepository } from '../repositories/job.repository.js';
import { JobFilterParams, buildJobFilter } from '../utils/filters.js';
import { getPaginationResult } from '../utils/pagination.js';
import { Job } from '../utils/types.js';

export class JobService {
    private jobRepository: JobRepository;

    constructor() {
        this.jobRepository = new JobRepository();
    }

    async getJobs(params: JobFilterParams & { page?: number; limit?: number }) {
        const page = Number(params.page) || 1;
        const limit = Number(params.limit) || 20;
        const skip = (page - 1) * limit;

        const where = buildJobFilter(params);

        const [jobs, total] = await Promise.all([
            this.jobRepository.findAll({
                where,
                skip,
                take: limit,
                orderBy: { scrapedAt: 'desc' },
            }),
            this.jobRepository.count(where),
        ]);

        return {
            success: true,
            data: jobs,
            pagination: getPaginationResult(total, limit, page),
        };
    }

    async saveJobs(jobs: Job[]) {
        await this.jobRepository.upsertMany(jobs);
        return { success: true, count: jobs.length };
    }
}
