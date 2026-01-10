import { Router } from 'express';
import { ScrapeController } from '../controllers/scrape.controller.js';

const router = Router();

router.post('/indeed', ScrapeController.scrapeIndeed);
router.post('/linkedin', ScrapeController.scrapeLinkedin);

export const scrapeRoutes = router;
