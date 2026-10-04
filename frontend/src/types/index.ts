export interface User {
  id: string;
  email: string;
  name: string;
}

export interface UserProfile {
  id: string;
  userId: string;
  age: number;
  heightCm: number;
  weightKg: number;
  gender: string;
  activityLevel: string;
  fitnessExperience: string;
  fitnessGoal: string;
  dietaryPreference: string;
  allergies: string;
  preferredCuisine: string;
  foodBudget: string;
  workoutDaysPerWeek: number;
  workoutDurationMin: number;
  workoutLocation: string;
  isOnboarded: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface NutritionTarget {
  id: string;
  userId: string;
  dailyCalories: number;
  dailyProteinGrams: number;
  dailyCarbsGrams: number;
  dailyFatGrams: number;
  dailyWaterGlasses: number;
  bmr: number;
  tdee: number;
  disclaimerNote: string;
}

export interface DailyNutritionSummary {
  caloriesConsumed: number;
  proteinConsumed: number;
  carbsConsumed: number;
  fatConsumed: number;
  fiberConsumed: number;
  remainingCalories: number;
  remainingProtein: number;
  remainingCarbs: number;
  remainingFat: number;
  waterGlasses: number;
  remainingWaterGlasses: number;
  calorieProgressPercent: number;
  proteinProgressPercent: number;
  carbsProgressPercent: number;
  fatProgressPercent: number;
  waterProgressPercent: number;
}

export interface MealLogItem {
  id: string;
  mealLogId: string;
  foodId?: string | null;
  foodName: string;
  servingQuantity: number;
  servingUnit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  createdAt?: string;
}

export interface MealCategoryData {
  mealType: string;
  label: string;
  items: MealLogItem[];
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface DailyNutritionResponse {
  success: boolean;
  date: string;
  target: NutritionTarget;
  summary: DailyNutritionSummary;
  meals: MealCategoryData[];
}

export interface FoodItem {
  id: string;
  name: string;
  servingSize: number;
  servingUnit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  category: string;
  cuisine: string;
  isVegetarian: boolean;
  isVegan: boolean;
  allergens?: string | null;
  isCustom?: boolean;
}

export interface DietMealItem {
  id: string;
  dietMealId: string;
  foodId?: string | null;
  name: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface DietMeal {
  id: string;
  dietPlanId: string;
  mealType: string;
  title: string;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  items: DietMealItem[];
}

export interface DietPlan {
  id: string;
  userId: string;
  title: string;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
  isActive: boolean;
  meals: DietMeal[];
}

export interface FoodAlternative {
  foodId: string;
  name: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  reason: string;
}

export interface WorkoutExercise {
  id: string;
  workoutDayId: string;
  name: string;
  muscleGroup: string;
  sets: number;
  reps: string;
  restSec: number;
  difficulty: string;
  notes?: string | null;
  orderIndex: number;
}

export interface WorkoutDay {
  id: string;
  workoutPlanId: string;
  dayNumber: number;
  dayName: string;
  targetMuscles: string;
  isRestDay: boolean;
  exercises: WorkoutExercise[];
}

export interface WorkoutPlan {
  id: string;
  userId: string;
  title: string;
  goal: string;
  daysPerWeek: number;
  location: string;
  isActive: boolean;
  days: WorkoutDay[];
}

export interface WorkoutStats {
  totalCompleted: number;
  currentStreak: number;
  recentSessions: any[];
}

export interface ParsedFoodItem {
  foodId?: string;
  foodName: string;
  servingQuantity: number;
  servingUnit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  confidence: number;
}

export interface FoodGuardianAdvice {
  verdict: 'fits_well' | 'fits_with_adjustments' | 'exceeds_budget';
  verdictTitle: string;
  headline: string;
  advice: string;
  portionSuggestion: string;
  nutritionalImpact: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  healthyAlternatives: string[];
  restOfDayStrategy: string;
  disclaimer: string;
}

export interface CravingAlternative {
  name: string;
  description: string;
  calories: number;
  protein: number;
}

export interface CravingAnalysis {
  craving: string;
  canFit: boolean;
  verdict: string;
  estimatedImpact: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  portionSuggestion: string;
  healthyAlternatives: CravingAlternative[];
  balanceStrategy: string;
}

export interface TomorrowPlan {
  headline: string;
  preEventStrategy: string;
  eventPortionAdvice: string;
  proteinPriority: string;
  betterChoiceTips: string[];
  restOfDayBalance: string;
}

export interface ProgressTrendDay {
  date: string;
  label: string;
  weightKg: number | null;
  caloriesConsumed: number;
  targetCalories: number;
  proteinConsumed: number;
  targetProtein: number;
  workedOut: boolean;
}

export interface ProgressResponse {
  success: boolean;
  currentWeight: number | null;
  initialWeight: number | null;
  weightChange: number;
  targetCalories: number;
  targetProtein: number;
  trendData: ProgressTrendDay[];
  rawLogs: any[];
}
