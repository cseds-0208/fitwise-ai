import { Router } from 'express';
import { getFoods, getFoodById, createCustomFood, getFoodMetadata } from '../controllers/foodController';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.get('/meta', getFoodMetadata);
router.get('/', getFoods);
router.get('/:id', getFoodById);
router.post('/custom', authenticateToken, createCustomFood);

export default router;
