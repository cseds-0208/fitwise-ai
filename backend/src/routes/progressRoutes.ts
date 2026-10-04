import { Router } from 'express';
import { logProgress, getProgressHistory } from '../controllers/progressController';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticateToken);

router.post('/log', logProgress);
router.get('/history', getProgressHistory);

export default router;
