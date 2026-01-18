import { Router } from 'express';
import { UserController } from '../controllers/user.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.put('/profile', authenticateToken, UserController.updateProfile);
router.get('/profile', authenticateToken, UserController.getProfile);

export default router;
