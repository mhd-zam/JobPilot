import 'dotenv/config'; // Load .env
import express from 'express';
import { scrapeRoutes } from './routes/scrape.routes.js';
import { jobRoutes } from './routes/job.routes.js';
import cors from 'cors';
import path from 'path';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors()); // Allow frontend access
app.use(express.json());

// API Routes
app.use('/api/scrape', scrapeRoutes);
app.use('/api/jobs', jobRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Scrape endpoint: POST http://localhost:${PORT}/api/scrape/indeed`);
    console.log(`Scrape endpoint: POST http://localhost:${PORT}/api/scrape/linkedin`);
    console.log(`Jobs endpoint: GET http://localhost:${PORT}/api/jobs`);
});
