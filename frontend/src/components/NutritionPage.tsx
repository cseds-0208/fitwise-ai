import React from 'react';
import {
  PieChart,
  Droplets,
  Flame,
  Activity,
  HeartPulse,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { NutritionTarget, DailyNutritionSummary, UserProfile } from '../types';
import { api } from '../services/api';

interface NutritionPageProps {
  target: NutritionTarget | null;
  summary: DailyNutritionSummary | null;
  profile: UserProfile | null;
  onRefresh: () => void;
}

export const NutritionPage: React.FC<NutritionPageProps> = ({
  target,
  summary,
  profile,
  onRefresh,
}) => {
  const handleWaterClick = async (change: number) => {
    try {
      await api.nutrition.logWater(change);
      onRefresh();
    } catch (err) {
      console.error('Error logging water:', err);
    }
  };

  const currentGlasses = summary?.waterGlasses || 0;
  const targetGlasses = target?.dailyWaterGlasses || 10;

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
          <PieChart className="w-3.5 h-3.5" />
          <span>Evidence-Based Nutrition Engine</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Macronutrient & Hydration Targets
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Calculated using the clinical Mifflin-St Jeor BMR and sports nutrition macronutrient allocation.
        </p>
      </div>

      {/* Primary Calorie & Macro Target Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Calorie Card */}
        <div className="fit-card p-5 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
            <span>Daily Calories</span>
            <Flame className="w-4 h-4 text-orange-500" />
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white">
            {target?.dailyCalories || 2000} <span className="text-sm font-normal text-slate-400">kcal</span>
          </div>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Consumed Today:</span>
              <strong className="text-slate-900 dark:text-white">{summary?.caloriesConsumed || 0} kcal</strong>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Remaining Budget:</span>
              <strong className="text-orange-500">{summary?.remainingCalories || 0} kcal</strong>
            </div>
          </div>
          <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-orange-500 rounded-full"
              style={{ width: `${summary?.calorieProgressPercent || 0}%` }}
            ></div>
          </div>
        </div>

        {/* Protein Card */}
        <div className="fit-card p-5 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
            <span>Protein Target</span>
            <span className="text-xs text-emerald-500 font-bold">~2.0g/kg</span>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white">
            {target?.dailyProteinGrams || 150} <span className="text-sm font-normal text-slate-400">g</span>
          </div>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Consumed Today:</span>
              <strong className="text-slate-900 dark:text-white">{summary?.proteinConsumed || 0}g</strong>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Remaining:</span>
              <strong className="text-emerald-500">{summary?.remainingProtein || 0}g</strong>
            </div>
          </div>
          <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full"
              style={{ width: `${summary?.proteinProgressPercent || 0}%` }}
            ></div>
          </div>
        </div>

        {/* Carbs Card */}
        <div className="fit-card p-5 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
            <span>Carbohydrates</span>
            <span className="text-xs text-amber-500">🌾 Energy</span>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white">
            {target?.dailyCarbsGrams || 250} <span className="text-sm font-normal text-slate-400">g</span>
          </div>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Consumed Today:</span>
              <strong className="text-slate-900 dark:text-white">{summary?.carbsConsumed || 0}g</strong>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Remaining:</span>
              <strong className="text-amber-500">{summary?.remainingCarbs || 0}g</strong>
            </div>
          </div>
          <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full"
              style={{ width: `${summary?.carbsProgressPercent || 0}%` }}
            ></div>
          </div>
        </div>

        {/* Fat Card */}
        <div className="fit-card p-5 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
            <span>Healthy Fats</span>
            <span className="text-xs text-purple-500">🥑 Hormones</span>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white">
            {target?.dailyFatGrams || 70} <span className="text-sm font-normal text-slate-400">g</span>
          </div>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Consumed Today:</span>
              <strong className="text-slate-900 dark:text-white">{summary?.fatConsumed || 0}g</strong>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Remaining:</span>
              <strong className="text-purple-500">{summary?.remainingFat || 0}g</strong>
            </div>
          </div>
          <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-purple-500 rounded-full"
              style={{ width: `${summary?.fatProgressPercent || 0}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Water Hydration Station */}
      <div className="fit-card p-6 sm:p-8 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/15 text-cyan-500 flex items-center justify-center font-bold">
              <Droplets className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 dark:text-white text-lg">
                Daily Water Hydration Tracker
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Target: {targetGlasses} glasses (~{(targetGlasses * 0.25).toFixed(1)} Liters based on 35ml/kg + workout activity).
              </p>
            </div>
          </div>

          {/* Stepper Controls */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleWaterClick(-1)}
              disabled={currentGlasses <= 0}
              className="px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              - 1 Glass
            </button>
            <span className="font-black text-lg text-slate-900 dark:text-white min-w-[60px] text-center">
              {currentGlasses} / {targetGlasses}
            </span>
            <button
              type="button"
              onClick={() => handleWaterClick(1)}
              className="px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-bold text-sm shadow-md shadow-cyan-500/20 transition-all"
            >
              + 1 Glass
            </button>
          </div>
        </div>

        {/* Visual Glass Icons Grid */}
        <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-12 gap-3 py-2">
          {Array.from({ length: Math.max(targetGlasses, currentGlasses) }).map((_, idx) => {
            const isFilled = idx < currentGlasses;
            return (
              <div
                key={idx}
                onClick={() => handleWaterClick(isFilled ? -1 : 1)}
                className={`p-3 rounded-2xl border cursor-pointer flex flex-col items-center justify-center gap-1 transition-all ${
                  isFilled
                    ? 'border-cyan-500 bg-cyan-500/15 text-cyan-500 shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-300 dark:text-slate-700 hover:border-cyan-400'
                }`}
                title={`Glass ${idx + 1} (250ml)`}
              >
                <Droplets className={`w-5 h-5 ${isFilled ? 'fill-cyan-500' : ''}`} />
                <span className="text-[10px] font-bold">{idx + 1}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Scientific Formula & BMR Breakdown Card */}
      <div className="fit-card p-6 sm:p-8 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-emerald-500" />
          <h2 className="font-extrabold text-slate-900 dark:text-white text-base">
            Behind the Math: Mifflin-St Jeor & TDEE Calculations
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600 dark:text-slate-300">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <strong className="text-slate-900 dark:text-white block mb-1">1. Basal Metabolic Rate (BMR)</strong>
            <p>
              Your body burns <strong>{target?.bmr} kcal/day</strong> simply maintaining vital organ function at rest, calculated using your age ({profile?.age}), height ({profile?.heightCm}cm), and weight ({profile?.weightKg}kg).
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <strong className="text-slate-900 dark:text-white block mb-1">2. Total Daily Energy Expenditure (TDEE)</strong>
            <p>
              Multiplying your BMR by your activity level ({profile?.activityLevel.replace('_', ' ')}) yields a maintenance burn rate of <strong>{target?.tdee} kcal/day</strong>.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <strong className="text-slate-900 dark:text-white block mb-1">3. Goal Adjustment</strong>
            <p>
              For your goal of <strong>{profile?.fitnessGoal.replace('_', ' ')}</strong>, your target is set to <strong>{target?.dailyCalories} kcal/day</strong>, ensuring healthy and sustainable progression.
            </p>
          </div>
        </div>

        {/* Medical disclaimer reminder */}
        <p className="text-[11px] text-slate-400 italic pt-2 border-t border-slate-100 dark:border-slate-800">
          {target?.disclaimerNote}
        </p>
      </div>
    </div>
  );
};
