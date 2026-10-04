import { Router } from 'express';
import authRoutes from './authRoutes';
import profileRoutes from './profileRoutes';
import foodRoutes from './foodRoutes';
import mealRoutes from './mealRoutes';
import dietRoutes from './dietRoutes';
import workoutRoutes from './workoutRoutes';
import progressRoutes from './progressRoutes';
import aiRoutes from './aiRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/foods', foodRoutes);
router.use('/meals', mealRoutes);
router.use('/diet', dietRoutes);
router.use('/workouts', workoutRoutes);
router.use('/progress', progressRoutes);
router.use('/ai', aiRoutes);

export default router;
