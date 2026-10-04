import { Router } from 'express';
import { submitOnboarding, updateProfile } from '../controllers/profileController';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticateToken);
router.post('/onboarding', submitOnboarding);
router.put('/update', updateProfile);

export default router;
