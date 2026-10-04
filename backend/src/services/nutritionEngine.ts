export interface ProfileData {
  age: number;
  heightCm: number;
  weightKg: number;
  gender: string;
  activityLevel: string;
  fitnessGoal: string;
  fitnessExperience?: string;
}

export interface CalculatedNutrition {
  bmr: number;
  tdee: number;
  dailyCalories: number;
  dailyProteinGrams: number;
  dailyCarbsGrams: number;
  dailyFatGrams: number;
  dailyWaterGlasses: number;
  waterMl: number;
  disclaimerNote: string;
}

export const MEDICAL_DISCLAIMER =
  'Nutrition and calorie estimates are approximate and for general fitness purposes. FitWise AI does not provide medical diagnosis or treatment. Always consult a healthcare professional before starting any radical diet or exercise program.';

export function calculateNutritionTargets(profile: ProfileData): CalculatedNutrition {
  const { age, heightCm, weightKg, gender, activityLevel, fitnessGoal } = profile;

  // 1. Calculate Basal Metabolic Rate (BMR) using Mifflin-St Jeor Equation
  let bmr: number;
  if (gender.toLowerCase() === 'male') {
    bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
  } else if (gender.toLowerCase() === 'female') {
    bmr = 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
  } else {
    // Non-binary / Other: midpoint approximation
    bmr = 10 * weightKg + 6.25 * heightCm - 5 * age - 78;
  }
  bmr = Math.round(bmr);

  // 2. Determine Physical Activity Level Multiplier
  let activityMultiplier = 1.375; // Default moderate
  switch (activityLevel.toLowerCase()) {
    case 'sedentary':
      activityMultiplier = 1.2;
      break;
    case 'lightly_active':
    case 'light':
      activityMultiplier = 1.375;
      break;
    case 'moderately_active':
    case 'moderate':
      activityMultiplier = 1.55;
      break;
    case 'very_active':
    case 'active':
      activityMultiplier = 1.725;
      break;
    case 'extra_active':
      activityMultiplier = 1.9;
      break;
    default:
      activityMultiplier = 1.4;
  }

  const tdee = Math.round(bmr * activityMultiplier);

  // 3. Adjust Caloric Target based on Fitness Goal
  let dailyCalories = tdee;
  let proteinPerKg = 1.6;

  switch (fitnessGoal.toLowerCase()) {
    case 'fat_loss':
    case 'weight_loss':
      // Safe moderate deficit ~450 kcal (preserves metabolic rate)
      dailyCalories = tdee - 450;
      proteinPerKg = 2.0; // Higher protein to spare lean muscle mass during deficit
      break;
    case 'muscle_gain':
      // Lean hypertrophy surplus ~250-300 kcal
      dailyCalories = tdee + 275;
      proteinPerKg = 2.0; // Optimal for muscle protein synthesis
      break;
    case 'weight_gain':
      dailyCalories = tdee + 500;
      proteinPerKg = 1.8;
      break;
    case 'maintenance':
    case 'general_fitness':
    default:
      dailyCalories = tdee;
      proteinPerKg = 1.6;
      break;
  }

  // Safety floor checks
  const minimumCalories = gender.toLowerCase() === 'female' ? 1200 : 1500;
  if (dailyCalories < minimumCalories) {
    dailyCalories = minimumCalories;
  }

  // 4. Calculate Macronutrients
  // Protein (4 kcal/g)
  let dailyProteinGrams = Math.round(weightKg * proteinPerKg);
  // Ensure protein doesn't exceed 35% of total caloric intake
  const maxProteinGrams = Math.round((dailyCalories * 0.35) / 4);
  if (dailyProteinGrams > maxProteinGrams) {
    dailyProteinGrams = maxProteinGrams;
  }

  // Fat (9 kcal/g): ~26-28% of total daily energy intake
  const fatCalories = dailyCalories * 0.28;
  const dailyFatGrams = Math.round(fatCalories / 9);

  // Carbohydrates (4 kcal/g): remainder of calories
  const remainingCaloriesForCarbs = dailyCalories - dailyProteinGrams * 4 - dailyFatGrams * 9;
  const dailyCarbsGrams = Math.max(50, Math.round(remainingCaloriesForCarbs / 4));

  // 5. Calculate Daily Water Hydration Target
  // 35ml per kg body weight + 500ml for active days
  const baseWaterMl = weightKg * 35;
  const activeWaterBonus = activityMultiplier >= 1.55 ? 500 : 250;
  const totalWaterMl = Math.round(baseWaterMl + activeWaterBonus);
  // Standard 250ml glass
  const dailyWaterGlasses = Math.max(6, Math.round(totalWaterMl / 250));

  return {
    bmr,
    tdee,
    dailyCalories: Math.round(dailyCalories),
    dailyProteinGrams,
    dailyCarbsGrams,
    dailyFatGrams,
    dailyWaterGlasses,
    waterMl: totalWaterMl,
    disclaimerNote: MEDICAL_DISCLAIMER,
  };
}
