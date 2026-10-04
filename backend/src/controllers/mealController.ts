import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

export async function getDailyNutrition(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    const dateStr = (req.query.date as string) || new Date().toISOString().split('T')[0];

    // Fetch user targets
    const target = await prisma.nutritionTarget.findUnique({ where: { userId } });
    if (!target) {
      res.status(404).json({ success: false, error: 'Nutrition targets not configured. Complete onboarding first.' });
      return;
    }

    // Fetch meal logs for date
    const mealLogs = await prisma.mealLog.findMany({
      where: { userId, date: dateStr },
      include: {
        items: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    // Fetch water log for date
    const waterLog = await prisma.waterLog.findUnique({
      where: {
        userId_date: {
          userId,
          date: dateStr,
        },
      },
    });

    // Aggregate totals
    let caloriesConsumed = 0;
    let proteinConsumed = 0;
    let carbsConsumed = 0;
    let fatConsumed = 0;
    let fiberConsumed = 0;

    const mealsMap: Record<string, any> = {
      breakfast: { mealType: 'breakfast', label: 'Breakfast', items: [], calories: 0, protein: 0, carbs: 0, fat: 0 },
      morning_snack: { mealType: 'morning_snack', label: 'Morning Snack', items: [], calories: 0, protein: 0, carbs: 0, fat: 0 },
      lunch: { mealType: 'lunch', label: 'Lunch', items: [], calories: 0, protein: 0, carbs: 0, fat: 0 },
      evening_snack: { mealType: 'evening_snack', label: 'Evening Snack', items: [], calories: 0, protein: 0, carbs: 0, fat: 0 },
      dinner: { mealType: 'dinner', label: 'Dinner', items: [], calories: 0, protein: 0, carbs: 0, fat: 0 },
    };

    for (const log of mealLogs) {
      const typeKey = log.mealType.toLowerCase();
      if (!mealsMap[typeKey]) {
        mealsMap[typeKey] = { mealType: typeKey, label: typeKey, items: [], calories: 0, protein: 0, carbs: 0, fat: 0 };
      }

      for (const item of log.items) {
        caloriesConsumed += item.calories;
        proteinConsumed += item.protein;
        carbsConsumed += item.carbs;
        fatConsumed += item.fat;
        fiberConsumed += item.fiber;

        mealsMap[typeKey].items.push(item);
        mealsMap[typeKey].calories += item.calories;
        mealsMap[typeKey].protein += item.protein;
        mealsMap[typeKey].carbs += item.carbs;
        mealsMap[typeKey].fat += item.fat;
      }
    }

    // Round values
    caloriesConsumed = Math.round(caloriesConsumed);
    proteinConsumed = Math.round(proteinConsumed * 10) / 10;
    carbsConsumed = Math.round(carbsConsumed * 10) / 10;
    fatConsumed = Math.round(fatConsumed * 10) / 10;
    fiberConsumed = Math.round(fiberConsumed * 10) / 10;

    const remainingCalories = Math.max(0, target.dailyCalories - caloriesConsumed);
    const remainingProtein = Math.max(0, Math.round((target.dailyProteinGrams - proteinConsumed) * 10) / 10);
    const remainingCarbs = Math.max(0, Math.round((target.dailyCarbsGrams - carbsConsumed) * 10) / 10);
    const remainingFat = Math.max(0, Math.round((target.dailyFatGrams - fatConsumed) * 10) / 10);

    const waterGlasses = waterLog ? waterLog.glasses : 0;
    const remainingWaterGlasses = Math.max(0, target.dailyWaterGlasses - waterGlasses);

    res.json({
      success: true,
      date: dateStr,
      target,
      summary: {
        caloriesConsumed,
        proteinConsumed,
        carbsConsumed,
        fatConsumed,
        fiberConsumed,
        remainingCalories,
        remainingProtein,
        remainingCarbs,
        remainingFat,
        waterGlasses,
        remainingWaterGlasses,
        calorieProgressPercent: Math.min(100, Math.round((caloriesConsumed / target.dailyCalories) * 100)),
        proteinProgressPercent: Math.min(100, Math.round((proteinConsumed / target.dailyProteinGrams) * 100)),
        carbsProgressPercent: Math.min(100, Math.round((carbsConsumed / target.dailyCarbsGrams) * 100)),
        fatProgressPercent: Math.min(100, Math.round((fatConsumed / target.dailyFatGrams) * 100)),
        waterProgressPercent: Math.min(100, Math.round((waterGlasses / target.dailyWaterGlasses) * 100)),
      },
      meals: Object.values(mealsMap),
    });
  } catch (err: any) {
    console.error('Get daily nutrition error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error fetching daily nutrition.' });
  }
}

export async function logMealItem(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    const {
      mealType,
      date,
      foodId,
      foodName,
      servingQuantity,
      servingUnit,
      calories,
      protein,
      carbs,
      fat,
      fiber,
    } = req.body;

    if (!mealType || !foodName || calories === undefined || protein === undefined) {
      res.status(400).json({
        success: false,
        error: 'Meal type, food name, calories, and protein are required.',
      });
      return;
    }

    const logDate = date || new Date().toISOString().split('T')[0];

    // Find or create parent MealLog
    let mealLog = await prisma.mealLog.findFirst({
      where: {
        userId,
        date: logDate,
        mealType: mealType.toLowerCase(),
      },
    });

    if (!mealLog) {
      mealLog = await prisma.mealLog.create({
        data: {
          userId,
          date: logDate,
          mealType: mealType.toLowerCase(),
        },
      });
    }

    // Create MealLogItem
    const item = await prisma.mealLogItem.create({
      data: {
        mealLogId: mealLog.id,
        foodId: foodId || null,
        foodName,
        servingQuantity: Number(servingQuantity) || 1.0,
        servingUnit: servingUnit || 'serving',
        calories: Number(calories),
        protein: Number(protein),
        carbs: Number(carbs) || 0,
        fat: Number(fat) || 0,
        fiber: Number(fiber) || 0,
      },
    });

    res.status(201).json({ success: true, item });
  } catch (err: any) {
    console.error('Log meal item error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error logging meal item.' });
  }
}

export async function logMultipleMealItems(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    const { mealType, date, items } = req.body;

    if (!mealType || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({ success: false, error: 'Meal type and array of items required.' });
      return;
    }

    const logDate = date || new Date().toISOString().split('T')[0];

    let mealLog = await prisma.mealLog.findFirst({
      where: {
        userId,
        date: logDate,
        mealType: mealType.toLowerCase(),
      },
    });

    if (!mealLog) {
      mealLog = await prisma.mealLog.create({
        data: {
          userId,
          date: logDate,
          mealType: mealType.toLowerCase(),
        },
      });
    }

    const createdItems = [];
    for (const it of items) {
      const created = await prisma.mealLogItem.create({
        data: {
          mealLogId: mealLog.id,
          foodId: it.foodId || null,
          foodName: it.foodName,
          servingQuantity: Number(it.servingQuantity) || 1.0,
          servingUnit: it.servingUnit || 'serving',
          calories: Number(it.calories),
          protein: Number(it.protein),
          carbs: Number(it.carbs) || 0,
          fat: Number(it.fat) || 0,
          fiber: Number(it.fiber) || 0,
        },
      });
      createdItems.push(created);
    }

    res.status(201).json({ success: true, items: createdItems });
  } catch (err: any) {
    console.error('Log multiple meal items error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error logging items.' });
  }
}

export async function updateMealItem(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { servingQuantity, calories, protein, carbs, fat } = req.body;

    const updated = await prisma.mealLogItem.update({
      where: { id: String(id) },
      data: {
        servingQuantity: Number(servingQuantity),
        calories: Number(calories),
        protein: Number(protein),
        carbs: carbs !== undefined ? Number(carbs) : undefined,
        fat: fat !== undefined ? Number(fat) : undefined,
      },
    });

    res.json({ success: true, item: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Error updating item.' });
  }
}

export async function deleteMealItem(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    await prisma.mealLogItem.delete({ where: { id: String(id) } });
    res.json({ success: true, message: 'Item deleted.' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Error deleting item.' });
  }
}

export async function logWater(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    const { date, change } = req.body; // change: +1, -1, or set absolute number
    const logDate = date || new Date().toISOString().split('T')[0];

    const existing = await prisma.waterLog.findUnique({
      where: {
        userId_date: { userId, date: logDate },
      },
    });

    let currentGlasses = existing ? existing.glasses : 0;
    if (change !== undefined) {
      currentGlasses = Math.max(0, currentGlasses + Number(change));
    }

    const updated = await prisma.waterLog.upsert({
      where: {
        userId_date: { userId, date: logDate },
      },
      update: {
        glasses: currentGlasses,
      },
      create: {
        userId,
        date: logDate,
        glasses: currentGlasses,
      },
    });

    res.json({ success: true, waterGlasses: updated.glasses });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Error updating water log.' });
  }
}
