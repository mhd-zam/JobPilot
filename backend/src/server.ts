import { config } from './config/env.js';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { scrapeRoutes } from './routes/scrape.routes.js';
import { jobRoutes } from './routes/job.routes.js';
import authRoutes from './routes/auth.routes.js';
import resumeRoutes from './routes/resume.routes.js';
import userRoutes from './routes/user.routes.js';
import applicationRoutes from './routes/application.routes.js';
import pdfRoutes from './routes/pdf.routes.js';
import companyRoutes from './routes/company.routes.js';
import { logger } from './utils/logger.js';
import { errorHandler } from './middleware/error.middleware.js';

const app = express();
const PORT = config.PORT;

// Security Middleware
app.use(helmet());
app.use(cors()); // Configure specific origins in production!
app.use(express.json());

// Request logger middleware
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.url}`);
    next();
});

// API Routes
app.use('/api/scrape', scrapeRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/user', userRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/pdf', pdfRoutes);
app.use('/api/companies', companyRoutes);


// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Global Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
    logger.info(`Server is running on http://localhost:${PORT}`);
    logger.info(`Scrape endpoint: POST http://localhost:${PORT}/api/scrape/indeed`);
    logger.info(`Scrape endpoint: POST http://localhost:${PORT}/api/scrape/linkedin`);
    logger.info(`Jobs endpoint: GET http://localhost:${PORT}/api/jobs`);
});
