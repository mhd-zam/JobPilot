import { Router } from 'express';
import { ApplicationController } from '../controllers/application.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/generate', authenticateToken, ApplicationController.generate);
router.get('/:jobId', authenticateToken, ApplicationController.getByJob);

export default router;
