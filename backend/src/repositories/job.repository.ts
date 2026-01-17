
import { Prisma, Job as PrismaJob } from '@prisma/client';
import { prisma } from '../utils/prisma.js';
import { Job } from '../utils/types.js';

export class JobRepository {
    async findAll(params: {
        skip?: number;
        take?: number;
        where?: Prisma.JobWhereInput;
        orderBy?: Prisma.JobOrderByWithRelationInput;
    }): Promise<PrismaJob[]> {
        const { skip, take, where, orderBy } = params;
        return prisma.job.findMany({
            skip,
            take,
            where,
            orderBy,
        });
    }

    async count(where?: Prisma.JobWhereInput): Promise<number> {
        return prisma.job.count({ where });
    }

    async upsertJob(job: Job): Promise<PrismaJob> {
        return prisma.job.upsert({
            where: {
                title_company_applyUrl: {
                    title: job.title,
                    company: job.company,
                    applyUrl: job.applyUrl,
                },
            },
            update: {}, // Do not update existing jobs
            create: {
                title: job.title,
                company: job.company,
                location: job.location,
                applyUrl: job.applyUrl,
                source: job.source,
                postedAt: job.postedAt ?? null,
                description: job.description ?? null,
                scrapedAt: new Date(job.scrapedAt),
            },
        });
    }

    async upsertMany(jobs: Job[]): Promise<void> {
        // Prisma doesn't support bulk upsert easily with different where clauses per item,
        // so promise.all is acceptable here for now.
        await Promise.all(jobs.map((job) => this.upsertJob(job)));
    }
}
