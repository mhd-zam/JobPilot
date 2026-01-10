import { Router } from 'express';
import { JobController } from '../controllers/job.controller.js';

const router = Router();

router.get('/', JobController.getJobs);

export const jobRoutes = router;
