import { Router } from 'express';
import { UserController } from '../controllers/user.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.put('/profile', authenticateToken, UserController.updateProfile);
router.get('/profile', authenticateToken, UserController.getProfile);

router.post('/target-skills', authenticateToken, UserController.addTargetSkill);
router.delete('/target-skills/:skill', authenticateToken, UserController.removeTargetSkill);

export default router;
