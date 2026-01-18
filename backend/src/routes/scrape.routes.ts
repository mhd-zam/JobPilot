import { Router } from 'express';
import { ScrapeController } from '../controllers/scrape.controller.js';

import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/indeed', ScrapeController.scrapeIndeed);
router.post('/linkedin', authenticateToken, ScrapeController.scrapeLinkedin);

export const scrapeRoutes = router;
