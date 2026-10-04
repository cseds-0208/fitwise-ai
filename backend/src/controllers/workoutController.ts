import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import {
  generateWorkoutPlanForUser,
  getActiveWorkoutPlan,
  logWorkoutSession,
  getWorkoutStats,
} from '../services/workoutService';

export async function getCurrentWorkoutPlan(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    let plan = await getActiveWorkoutPlan(userId);
    if (!plan) {
      plan = await generateWorkoutPlanForUser(userId);
    }

    const stats = await getWorkoutStats(userId);

    res.json({ success: true, plan, stats });
  } catch (err: any) {
    console.error('Get workout plan error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error fetching workout plan.' });
  }
}

export async function regenerateWorkoutPlan(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    const plan = await generateWorkoutPlanForUser(userId);
    res.json({ success: true, plan });
  } catch (err: any) {
    console.error('Regenerate workout plan error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error generating workout plan.' });
  }
}

export async function completeWorkoutSession(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    const { dayName, durationMin, completedExercises, notes } = req.body;

    if (!dayName || !Array.isArray(completedExercises)) {
      res.status(400).json({ success: false, error: 'dayName and completedExercises array are required.' });
      return;
    }

    const session = await logWorkoutSession(userId, {
      dayName,
      durationMin: Number(durationMin) || 45,
      completedExercises,
      notes,
    });

    const stats = await getWorkoutStats(userId);

    res.status(201).json({ success: true, session, stats });
  } catch (err: any) {
    console.error('Log workout session error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error saving workout session.' });
  }
}

export async function getStats(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    const stats = await getWorkoutStats(userId);
    res.json({ success: true, stats });
  } catch (err: any) {
    res.status(500).json({ success: false, error: 'Error fetching stats.' });
  }
}
