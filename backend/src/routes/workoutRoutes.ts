import { Router } from 'express';
import {
  getCurrentWorkoutPlan,
  regenerateWorkoutPlan,
  completeWorkoutSession,
  getStats,
} from '../controllers/workoutController';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticateToken);

router.get('/active', getCurrentWorkoutPlan);
router.post('/generate', regenerateWorkoutPlan);
router.post('/session', completeWorkoutSession);
router.get('/stats', getStats);

export default router;
