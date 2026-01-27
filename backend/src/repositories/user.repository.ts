import { prisma } from '../utils/prisma.js';
import { User, Prisma } from '@prisma/client';

export class UserRepository {
    private prisma = prisma;

    async create(data: Prisma.UserCreateInput): Promise<User> {
        return this.prisma.user.create({ data });
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.prisma.user.findUnique({ where: { email } });
    }

    async findById(id: string): Promise<User | null> {
        return this.prisma.user.findUnique({ where: { id } });
    }

    // New method for Resume
    async updateProfile(userId: string, data: {
        resumeText?: string;
        skills?: string[];
        experienceLevel?: string | null;
        preferredRoles?: string[];
        preferredLocations?: string[];
        targetSkills?: string[];
    }) {
        return prisma.user.update({
            where: { id: userId },
            data,
            select: {
                id: true,
                name: true,
                email: true,
                skills: true,
                experienceLevel: true,
                preferredRoles: true,
                preferredLocations: true,
                targetSkills: true
            }
        });
    }
}
