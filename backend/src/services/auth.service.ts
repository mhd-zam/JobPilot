
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../repositories/user.repository.js';
import { config } from '../config/env.js';
import { AppError } from '../middleware/error.middleware.js';
import { Prisma, User } from '@prisma/client';

export class AuthService {
    private userRepository: UserRepository;

    constructor() {
        this.userRepository = new UserRepository();
    }

    private generateToken(userId: string): string {
        return jwt.sign({ userId }, config.JWT_SECRET, { expiresIn: '7d' });
    }

    async register(data: { email: string; password: string; name?: string }) {
        const existingUser = await this.userRepository.findByEmail(data.email);
        if (existingUser) {
            throw new AppError('User already exists', 400);
        }

        const hashedPassword = await bcrypt.hash(data.password, 10);

        const newUser = await this.userRepository.create({
            email: data.email,
            password: hashedPassword,
            name: data.name,
        });

        const token = this.generateToken(newUser.id);

        return {
            user: this.sanitizeUser(newUser),
            token,
        };
    }

    async login(data: { email: string; password: string }) {
        const user = await this.userRepository.findByEmail(data.email);
        if (!user) {
            throw new AppError('Invalid credentials', 401);
        }

        const isMatch = await bcrypt.compare(data.password, user.password);
        if (!isMatch) {
            throw new AppError('Invalid credentials', 401);
        }

        const token = this.generateToken(user.id);

        return {
            user: this.sanitizeUser(user),
            token,
        };
    }

    async getUserById(userId: string) {
        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new AppError('User not found', 404);
        }
        return this.sanitizeUser(user);
    }

    private sanitizeUser(user: User) {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }
}
