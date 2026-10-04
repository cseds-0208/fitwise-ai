import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import {
  generateDietPlanForUser,
  getActiveDietPlan,
  getFoodAlternatives,
  replaceDietMealItem,
} from '../services/dietService';

export async function getCurrentDietPlan(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    let plan = await getActiveDietPlan(userId);
    if (!plan) {
      plan = await generateDietPlanForUser(userId);
    }

    res.json({ success: true, plan });
  } catch (err: any) {
    console.error('Get diet plan error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error fetching diet plan.' });
  }
}

export async function regenerateDietPlan(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    const newPlan = await generateDietPlanForUser(userId);
    res.json({ success: true, plan: newPlan });
  } catch (err: any) {
    console.error('Regenerate diet plan error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error generating new diet plan.' });
  }
}

export async function getAlternativesForItem(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    const { itemId } = req.params;

    if (!userId || !itemId) {
      res.status(400).json({ success: false, error: 'User ID and Item ID are required.' });
      return;
    }

    const alternatives = await getFoodAlternatives(String(itemId), userId);
    res.json({ success: true, itemId, alternatives });
  } catch (err: any) {
    console.error('Get alternatives error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error fetching alternatives.' });
  }
}

export async function replaceItem(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { itemId } = req.params;
    const { alternative } = req.body;

    if (!itemId || !alternative) {
      res.status(400).json({ success: false, error: 'Item ID and alternative data required.' });
      return;
    }

    const updated = await replaceDietMealItem(String(itemId), alternative);
    res.json({ success: true, item: updated });
  } catch (err: any) {
    console.error('Replace item error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error replacing item in diet plan.' });
  }
}
