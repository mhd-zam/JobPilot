import { Router } from 'express';
import { ResumeController } from '../controllers/resume.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

import multer from 'multer';

const upload = multer();
const router = Router();

router.put('/', authenticateToken, upload.single('resume'), ResumeController.updateResume);
router.post('/analyze', authenticateToken, ResumeController.analyzeJobMatch);

export default router;
