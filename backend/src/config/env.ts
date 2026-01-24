
import { z } from 'zod';
import 'dotenv/config';

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.string().default('4000').transform((val) => parseInt(val, 10)),
    DATABASE_URL: z.string().url(),
    LINKEDIN_EMAIL: z.string().min(1, "LinkedIn Email is required"),
    LINKEDIN_PASSWORD: z.string().min(1, "LinkedIn Password is required"),
    JWT_SECRET: z.string().min(10, "JWT Secret must be at least 10 chars"),
    GEMINI_API_KEY: z.string().min(1, "Gemini API Key is required"),
    FRONTEND_URL: z.string().default('http://frontend:3000'),
});

const parseEnv = () => {
    const parsed = envSchema.safeParse(process.env);

    if (!parsed.success) {
        console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
        throw new Error('Invalid environment variables');
    }

    return parsed.data;
};

export const config = parseEnv();
