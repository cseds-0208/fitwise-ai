import { Router } from 'express';
import {
  getCurrentDietPlan,
  regenerateDietPlan,
  getAlternativesForItem,
  replaceItem,
} from '../controllers/dietController';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticateToken);

router.get('/active', getCurrentDietPlan);
router.post('/generate', regenerateDietPlan);
router.get('/alternatives/:itemId', getAlternativesForItem);
router.post('/replace/:itemId', replaceItem);

export default router;
