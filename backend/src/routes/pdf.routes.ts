import { Router } from 'express';
import { PdfController } from '../controllers/pdf.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

// PDF generation endpoint (authenticated)
router.post('/generate', authenticateToken, PdfController.generate);

// Get content by token (public - called from render page)
router.get('/content/:token', PdfController.getContent);

export default router;
