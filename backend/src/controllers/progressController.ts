import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

export async function logProgress(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    const { date, weightKg, waistCm, chestCm, armsCm, hipsCm, notes } = req.body;
    const logDate = date || new Date().toISOString().split('T')[0];

    const record = await prisma.progressLog.upsert({
      where: {
        userId_date: {
          userId,
          date: logDate,
        },
      },
      update: {
        weightKg: weightKg !== undefined ? Number(weightKg) : undefined,
        waistCm: waistCm !== undefined ? Number(waistCm) : undefined,
        chestCm: chestCm !== undefined ? Number(chestCm) : undefined,
        armsCm: armsCm !== undefined ? Number(armsCm) : undefined,
        hipsCm: hipsCm !== undefined ? Number(hipsCm) : undefined,
        notes: notes !== undefined ? notes : undefined,
      },
      create: {
        userId,
        date: logDate,
        weightKg: weightKg !== undefined ? Number(weightKg) : null,
        waistCm: waistCm !== undefined ? Number(waistCm) : null,
        chestCm: chestCm !== undefined ? Number(chestCm) : null,
        armsCm: armsCm !== undefined ? Number(armsCm) : null,
        hipsCm: hipsCm !== undefined ? Number(hipsCm) : null,
        notes: notes || null,
      },
    });

    // Also update weight in UserProfile if entered today
    if (weightKg && logDate === new Date().toISOString().split('T')[0]) {
      await prisma.userProfile.update({
        where: { userId },
        data: { weightKg: Number(weightKg) },
      });
    }

    res.json({ success: true, record });
  } catch (err: any) {
    console.error('Log progress error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error saving progress.' });
  }
}

export async function getProgressHistory(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    const days = Number(req.query.days) || 14;

    // Fetch progress logs (weights & measurements)
    const logs = await prisma.progressLog.findMany({
      where: { userId },
      orderBy: { date: 'asc' },
      take: days,
    });

    // Fetch user target
    const target = await prisma.nutritionTarget.findUnique({ where: { userId } });
    const profile = await prisma.userProfile.findUnique({ where: { userId } });

    // Fetch meal logs within the period
    const today = new Date();
    const startDate = new Date();
    startDate.setDate(today.getDate() - days);
    const startDateStr = startDate.toISOString().split('T')[0];

    const mealLogs = await prisma.mealLog.findMany({
      where: {
        userId,
        date: { gte: startDateStr },
      },
      include: { items: true },
    });

    // Map calories and protein by date
    const dailyIntakeMap: Record<string, { calories: number; protein: number }> = {};
    for (const m of mealLogs) {
      if (!dailyIntakeMap[m.date]) {
        dailyIntakeMap[m.date] = { calories: 0, protein: 0 };
      }
      for (const it of m.items) {
        dailyIntakeMap[m.date].calories += it.calories;
        dailyIntakeMap[m.date].protein += it.protein;
      }
    }

    // Fetch workout sessions in window
    const workoutSessions = await prisma.workoutSession.findMany({
      where: {
        userId,
        date: { gte: startDateStr },
        completed: true,
      },
    });

    const workoutDates = new Set(workoutSessions.map((w) => w.date));

    // Build unified day-by-day trend data
    const trendData = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateKey = d.toISOString().split('T')[0];

      const matchingLog = logs.find((l) => l.date === dateKey);
      const intake = dailyIntakeMap[dateKey] || { calories: 0, protein: 0 };

      trendData.push({
        date: dateKey,
        label: `${d.getMonth() + 1}/${d.getDate()}`,
        weightKg: matchingLog?.weightKg || null,
        caloriesConsumed: Math.round(intake.calories),
        targetCalories: target?.dailyCalories || 2000,
        proteinConsumed: Math.round(intake.protein * 10) / 10,
        targetProtein: target?.dailyProteinGrams || 150,
        workedOut: workoutDates.has(dateKey),
      });
    }

    // Latest weight and change calculation
    const weightsLogged = logs.filter((l) => l.weightKg !== null).map((l) => l.weightKg as number);
    const currentWeight = weightsLogged.length > 0 ? weightsLogged[weightsLogged.length - 1] : profile?.weightKg || null;
    const initialWeight = weightsLogged.length > 0 ? weightsLogged[0] : currentWeight;
    const weightChange = currentWeight && initialWeight ? +(currentWeight - initialWeight).toFixed(1) : 0;

    res.json({
      success: true,
      currentWeight,
      initialWeight,
      weightChange,
      targetCalories: target?.dailyCalories || 2000,
      targetProtein: target?.dailyProteinGrams || 150,
      trendData,
      rawLogs: logs,
    });
  } catch (err: any) {
    console.error('Get progress history error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error fetching progress trends.' });
  }
}
