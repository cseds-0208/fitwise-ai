import { Router } from 'express';
import {
  parseFoodText,
  consultFoodGuardian,
  getCravingAdvice,
  planTomorrowEvent,
  chatWithFitnessCoach,
  getChatHistory,
} from '../controllers/aiController';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticateToken);

router.post('/parse-food', parseFoodText);
router.post('/food-guardian', consultFoodGuardian);
router.post('/craving', getCravingAdvice);
router.post('/tomorrow-plan', planTomorrowEvent);
router.post('/chat', chatWithFitnessCoach);
router.get('/history', getChatHistory);

export default router;
