import { Router } from 'express';
import {
  getDailyNutrition,
  logMealItem,
  logMultipleMealItems,
  updateMealItem,
  deleteMealItem,
  logWater,
} from '../controllers/mealController';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticateToken);

router.get('/daily', getDailyNutrition);
router.post('/item', logMealItem);
router.post('/items-batch', logMultipleMealItems);
router.put('/item/:id', updateMealItem);
router.delete('/item/:id', deleteMealItem);
router.post('/water', logWater);

export default router;
