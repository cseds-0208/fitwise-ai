import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';
import { calculateNutritionTargets } from '../services/nutritionEngine';
import { generateDietPlanForUser } from '../services/dietService';
import { generateWorkoutPlanForUser } from '../services/workoutService';

export async function submitOnboarding(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    const {
      name,
      age,
      heightCm,
      weightKg,
      gender,
      activityLevel,
      fitnessExperience,
      fitnessGoal,
      dietaryPreference,
      allergies,
      preferredCuisine,
      foodBudget,
      workoutDaysPerWeek,
      workoutDurationMin,
      workoutLocation,
    } = req.body;

    if (!age || !heightCm || !weightKg || !gender || !activityLevel || !fitnessGoal) {
      res.status(400).json({
        success: false,
        error: 'Missing required biometric or fitness goal information.',
      });
      return;
    }

    // Update user name if provided
    if (name) {
      await prisma.user.update({
        where: { id: userId },
        data: { name: name.trim() },
      });
    }

    // 1. Upsert UserProfile
    const profile = await prisma.userProfile.upsert({
      where: { userId },
      update: {
        age: Number(age),
        heightCm: Number(heightCm),
        weightKg: Number(weightKg),
        gender: String(gender).toLowerCase(),
        activityLevel: String(activityLevel).toLowerCase(),
        fitnessExperience: String(fitnessExperience || 'intermediate').toLowerCase(),
        fitnessGoal: String(fitnessGoal).toLowerCase(),
        dietaryPreference: String(dietaryPreference || 'non_vegetarian').toLowerCase(),
        allergies: String(allergies || 'none'),
        preferredCuisine: String(preferredCuisine || 'mediterranean').toLowerCase(),
        foodBudget: String(foodBudget || 'medium').toLowerCase(),
        workoutDaysPerWeek: Number(workoutDaysPerWeek) || 4,
        workoutDurationMin: Number(workoutDurationMin) || 45,
        workoutLocation: String(workoutLocation || 'gym').toLowerCase(),
        isOnboarded: true,
      },
      create: {
        userId,
        age: Number(age),
        heightCm: Number(heightCm),
        weightKg: Number(weightKg),
        gender: String(gender).toLowerCase(),
        activityLevel: String(activityLevel).toLowerCase(),
        fitnessExperience: String(fitnessExperience || 'intermediate').toLowerCase(),
        fitnessGoal: String(fitnessGoal).toLowerCase(),
        dietaryPreference: String(dietaryPreference || 'non_vegetarian').toLowerCase(),
        allergies: String(allergies || 'none'),
        preferredCuisine: String(preferredCuisine || 'mediterranean').toLowerCase(),
        foodBudget: String(foodBudget || 'medium').toLowerCase(),
        workoutDaysPerWeek: Number(workoutDaysPerWeek) || 4,
        workoutDurationMin: Number(workoutDurationMin) || 45,
        workoutLocation: String(workoutLocation || 'gym').toLowerCase(),
        isOnboarded: true,
      },
    });

    // 2. Compute Deterministic Nutrition Targets
    const calculated = calculateNutritionTargets({
      age: profile.age,
      heightCm: profile.heightCm,
      weightKg: profile.weightKg,
      gender: profile.gender,
      activityLevel: profile.activityLevel,
      fitnessGoal: profile.fitnessGoal,
    });

    const target = await prisma.nutritionTarget.upsert({
      where: { userId },
      update: {
        dailyCalories: calculated.dailyCalories,
        dailyProteinGrams: calculated.dailyProteinGrams,
        dailyCarbsGrams: calculated.dailyCarbsGrams,
        dailyFatGrams: calculated.dailyFatGrams,
        dailyWaterGlasses: calculated.dailyWaterGlasses,
        bmr: calculated.bmr,
        tdee: calculated.tdee,
        disclaimerNote: calculated.disclaimerNote,
      },
      create: {
        userId,
        dailyCalories: calculated.dailyCalories,
        dailyProteinGrams: calculated.dailyProteinGrams,
        dailyCarbsGrams: calculated.dailyCarbsGrams,
        dailyFatGrams: calculated.dailyFatGrams,
        dailyWaterGlasses: calculated.dailyWaterGlasses,
        bmr: calculated.bmr,
        tdee: calculated.tdee,
        disclaimerNote: calculated.disclaimerNote,
      },
    });

    // 3. Generate initial Diet Plan & Workout Plan
    const [dietPlan, workoutPlan] = await Promise.all([
      generateDietPlanForUser(userId),
      generateWorkoutPlanForUser(userId),
    ]);

    res.json({
      success: true,
      profile,
      target,
      dietPlan,
      workoutPlan,
    });
  } catch (err: any) {
    console.error('Onboarding submission error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error processing onboarding.' });
  }
}

export async function updateProfile(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    const data = req.body;
    const existing = await prisma.userProfile.findUnique({ where: { userId } });
    if (!existing) {
      res.status(404).json({ success: false, error: 'User profile not found. Please complete onboarding first.' });
      return;
    }

    const updatedProfile = await prisma.userProfile.update({
      where: { userId },
      data: {
        age: data.age !== undefined ? Number(data.age) : existing.age,
        heightCm: data.heightCm !== undefined ? Number(data.heightCm) : existing.heightCm,
        weightKg: data.weightKg !== undefined ? Number(data.weightKg) : existing.weightKg,
        gender: data.gender || existing.gender,
        activityLevel: data.activityLevel || existing.activityLevel,
        fitnessExperience: data.fitnessExperience || existing.fitnessExperience,
        fitnessGoal: data.fitnessGoal || existing.fitnessGoal,
        dietaryPreference: data.dietaryPreference || existing.dietaryPreference,
        allergies: data.allergies !== undefined ? String(data.allergies) : existing.allergies,
        preferredCuisine: data.preferredCuisine || existing.preferredCuisine,
        foodBudget: data.foodBudget || existing.foodBudget,
        workoutDaysPerWeek: data.workoutDaysPerWeek ? Number(data.workoutDaysPerWeek) : existing.workoutDaysPerWeek,
        workoutDurationMin: data.workoutDurationMin ? Number(data.workoutDurationMin) : existing.workoutDurationMin,
        workoutLocation: data.workoutLocation || existing.workoutLocation,
      },
    });

    // Recalculate targets based on updated biometrics
    const calculated = calculateNutritionTargets({
      age: updatedProfile.age,
      heightCm: updatedProfile.heightCm,
      weightKg: updatedProfile.weightKg,
      gender: updatedProfile.gender,
      activityLevel: updatedProfile.activityLevel,
      fitnessGoal: updatedProfile.fitnessGoal,
    });

    const target = await prisma.nutritionTarget.upsert({
      where: { userId },
      update: {
        dailyCalories: calculated.dailyCalories,
        dailyProteinGrams: calculated.dailyProteinGrams,
        dailyCarbsGrams: calculated.dailyCarbsGrams,
        dailyFatGrams: calculated.dailyFatGrams,
        dailyWaterGlasses: calculated.dailyWaterGlasses,
        bmr: calculated.bmr,
        tdee: calculated.tdee,
      },
      create: {
        userId,
        dailyCalories: calculated.dailyCalories,
        dailyProteinGrams: calculated.dailyProteinGrams,
        dailyCarbsGrams: calculated.dailyCarbsGrams,
        dailyFatGrams: calculated.dailyFatGrams,
        dailyWaterGlasses: calculated.dailyWaterGlasses,
        bmr: calculated.bmr,
        tdee: calculated.tdee,
      },
    });

    res.json({
      success: true,
      profile: updatedProfile,
      target,
    });
  } catch (err: any) {
    console.error('Update profile error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error updating profile.' });
  }
}
