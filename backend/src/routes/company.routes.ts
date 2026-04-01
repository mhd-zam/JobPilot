import { Router } from 'express';
import { CompanyController } from '../controllers/company.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', authenticateToken, CompanyController.getCompanies);
router.get('/:id/jobs', authenticateToken, CompanyController.getCompanyJobs);
router.post('/:id/scrape', authenticateToken, CompanyController.scrapeTargetCompany);

export default router;
