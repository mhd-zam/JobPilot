import { Router } from 'express';
import { JobController } from '../controllers/job.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', authenticateToken, JobController.getJobs);

export const jobRoutes = router;
