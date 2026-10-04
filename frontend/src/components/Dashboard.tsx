import React, { useState } from 'react';
import {
  Flame,
  Dumbbell,
  Droplets,
  Sparkles,
  ShieldCheck,
  PlusCircle,
  Calendar,
  UtensilsCrossed,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  Clock,
  MessageSquare,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import {
  User,
  UserProfile,
  NutritionTarget,
  DailyNutritionSummary,
  MealCategoryData,
  WorkoutPlan,
} from '../types';
import { api } from '../services/api';

interface DashboardProps {
  user: User;
  profile: UserProfile | null;
  target: NutritionTarget | null;
  nutritionSummary: DailyNutritionSummary | null;
  meals: MealCategoryData[];
  workoutPlan: WorkoutPlan | null;
  onNavigate: (tab: string, meta?: any) => void;
  onRefreshNutrition: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  user,
  profile,
  target,
  nutritionSummary,
  meals,
  workoutPlan,
  onNavigate,
  onRefreshNutrition,
}) => {
  const [guardianQuery, setGuardianQuery] = useState('');
  const [guardianLoading, setGuardianLoading] = useState(false);
  const [guardianResult, setGuardianResult] = useState<any>(null);

  // Time greeting
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = user.name ? user.name.split(' ')[0] : 'Champion';

  const handleWaterClick = async (change: number) => {
    try {
      await api.nutrition.logWater(change);
      onRefreshNutrition();
    } catch (err) {
      console.error('Water update error:', err);
    }
  };

  const handleGuardianQuickAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guardianQuery.trim()) return;
    setGuardianLoading(true);
    setGuardianResult(null);
    try {
      const res = await api.ai.consultFoodGuardian(guardianQuery.trim());
      setGuardianResult(res.advice);
    } catch (err: any) {
      alert(err.message || 'Error consulting Food Guardian');
    } finally {
      setGuardianLoading(false);
    }
  };

  // Next workout day to display
  const activeWorkoutDay = workoutPlan?.days?.find((d) => !d.isRestDay) || workoutPlan?.days?.[0];

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Welcome & Motivation Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-emerald-600/90 via-teal-700/90 to-cyan-800/90 text-white shadow-xl shadow-emerald-500/10">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase tracking-wider backdrop-blur-sm mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>FitWise Daily Command Center</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            {greeting}, {firstName} 👋
          </h1>
          <p className="text-sm sm:text-base text-emerald-100 mt-1 max-w-xl">
            Goal: <strong className="capitalize">{profile?.fitnessGoal.replace('_', ' ') || 'Fitness'}</strong> • “Before you eat it, ask your AI.”
          </p>
        </div>

        {/* Quick Action Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onNavigate('food-logger')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-emerald-900 font-bold text-xs hover:bg-emerald-50 transition-all shadow-sm"
          >
            <PlusCircle className="w-4 h-4 text-emerald-600" />
            <span>Log Food</span>
          </button>
          <button
            onClick={() => onNavigate('food-guardian')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500/30 hover:bg-emerald-500/40 border border-white/20 text-white font-bold text-xs transition-all backdrop-blur-sm"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Ask AI</span>
          </button>
          <button
            onClick={() => onNavigate('workout')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs transition-all backdrop-blur-sm"
          >
            <Dumbbell className="w-4 h-4" />
            <span>Workout</span>
          </button>
        </div>
      </div>

      {/* Flagship: AI Food Guardian Quick Box */}
      <div className="fit-card p-5 sm:p-6 rounded-3xl bg-white/80 dark:bg-slate-800/80 border border-emerald-500/30 shadow-lg shadow-emerald-500/5">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-500">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-extrabold text-slate-900 dark:text-white text-base">
              AI Food Guardian: <span className="text-emerald-500">“What are you planning to eat?”</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Get contextual, supportive, non-judgmental guidance before eating.
            </p>
          </div>
        </div>

        <form onSubmit={handleGuardianQuickAsk} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={guardianQuery}
            onChange={(e) => setGuardianQuery(e.target.value)}
            placeholder="e.g. Can I eat 2 slices of pizza tonight? or I'm craving chocolate..."
            className="flex-1 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={guardianLoading || !guardianQuery.trim()}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-sm shadow-md shadow-emerald-500/20 hover:opacity-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{guardianLoading ? 'Evaluating...' : 'Ask Guardian'}</span>
          </button>
        </form>

        {/* Quick Suggestion Chips */}
        <div className="flex flex-wrap gap-2 mt-3 text-xs text-slate-500 dark:text-slate-400 items-center">
          <span className="font-semibold text-[11px] uppercase tracking-wider">Try asking:</span>
          {[
            'Can I eat pizza tonight?',
            'Craving dark chocolate',
            'Cheeseburger after workout?',
            'Ice cream after dinner?',
          ].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setGuardianQuery(chip)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700/60 hover:bg-emerald-500/10 hover:text-emerald-500 transition-colors text-xs"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Live Result Modal / Inline Card */}
        {guardianResult && (
          <div className="mt-4 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 animate-fade-in text-slate-900 dark:text-slate-100">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500 text-white">
                  {guardianResult.verdictTitle}
                </span>
              </div>
              <button
                onClick={() => setGuardianResult(null)}
                className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                Dismiss
              </button>
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-2">
              {guardianResult.headline}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              {guardianResult.advice}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 pt-3 border-t border-emerald-500/20 text-xs">
              <div>
                <strong className="text-emerald-600 dark:text-emerald-400">Portion Suggestion:</strong>{' '}
                {guardianResult.portionSuggestion}
              </div>
              <div>
                <strong className="text-emerald-600 dark:text-emerald-400">Rest of Day Strategy:</strong>{' '}
                {guardianResult.restOfDayStrategy}
              </div>
            </div>

            <div className="mt-3 text-right">
              <button
                onClick={() => onNavigate('food-guardian', { query: guardianQuery })}
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
              >
                Open Full Food Guardian Hub <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Today's Macro Goal Ring Cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-500" />
            <span>Today's Nutrition Goals</span>
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {/* Calories Card */}
          <div className="fit-card p-4 rounded-2xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1">
              <span>Calories</span>
              <Flame className="w-4 h-4 text-orange-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {nutritionSummary?.caloriesConsumed || 0}
              <span className="text-xs font-normal text-slate-400 ml-1">/ {target?.dailyCalories || 2000}</span>
            </div>
            <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full mt-2.5 overflow-hidden">
              <div
                className="h-full bg-orange-500 rounded-full transition-all duration-500"
                style={{ width: `${nutritionSummary?.calorieProgressPercent || 0}%` }}
              ></div>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 flex justify-between">
              <span>Left:</span>
              <strong className="text-orange-500">{nutritionSummary?.remainingCalories || 0} kcal</strong>
            </div>
          </div>

          {/* Protein Card */}
          <div className="fit-card p-4 rounded-2xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1">
              <span>Protein</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500">
                KEY
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {nutritionSummary?.proteinConsumed || 0}g
              <span className="text-xs font-normal text-slate-400 ml-1">/ {target?.dailyProteinGrams || 150}g</span>
            </div>
            <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full mt-2.5 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${nutritionSummary?.proteinProgressPercent || 0}%` }}
              ></div>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 flex justify-between">
              <span>Left:</span>
              <strong className="text-emerald-500">{nutritionSummary?.remainingProtein || 0}g</strong>
            </div>
          </div>

          {/* Carbs Card */}
          <div className="fit-card p-4 rounded-2xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1">
              <span>Carbohydrates</span>
              <span className="text-xs text-amber-500">🌾</span>
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {nutritionSummary?.carbsConsumed || 0}g
              <span className="text-xs font-normal text-slate-400 ml-1">/ {target?.dailyCarbsGrams || 250}g</span>
            </div>
            <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full mt-2.5 overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full transition-all duration-500"
                style={{ width: `${nutritionSummary?.carbsProgressPercent || 0}%` }}
              ></div>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 flex justify-between">
              <span>Left:</span>
              <strong className="text-amber-500">{nutritionSummary?.remainingCarbs || 0}g</strong>
            </div>
          </div>

          {/* Fat Card */}
          <div className="fit-card p-4 rounded-2xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1">
              <span>Healthy Fats</span>
              <span className="text-xs text-purple-500">🥑</span>
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {nutritionSummary?.fatConsumed || 0}g
              <span className="text-xs font-normal text-slate-400 ml-1">/ {target?.dailyFatGrams || 70}g</span>
            </div>
            <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full mt-2.5 overflow-hidden">
              <div
                className="h-full bg-purple-500 rounded-full transition-all duration-500"
                style={{ width: `${nutritionSummary?.fatProgressPercent || 0}%` }}
              ></div>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 flex justify-between">
              <span>Left:</span>
              <strong className="text-purple-500">{nutritionSummary?.remainingFat || 0}g</strong>
            </div>
          </div>

          {/* Water Tracker Card */}
          <div className="fit-card p-4 rounded-2xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 col-span-2 sm:col-span-1">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1">
              <span>Hydration</span>
              <Droplets className="w-4 h-4 text-cyan-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white flex items-baseline justify-between">
              <span>
                {nutritionSummary?.waterGlasses || 0}
                <span className="text-xs font-normal text-slate-400 ml-1">/ {target?.dailyWaterGlasses || 10}</span>
              </span>
              <span className="text-[10px] text-slate-400">glasses</span>
            </div>
            <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full mt-2.5 overflow-hidden">
              <div
                className="h-full bg-cyan-500 rounded-full transition-all duration-500"
                style={{ width: `${nutritionSummary?.waterProgressPercent || 0}%` }}
              ></div>
            </div>
            <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100 dark:border-slate-700/50">
              <span className="text-[11px] text-slate-500">Log:</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => handleWaterClick(-1)}
                  className="w-5 h-5 rounded bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-xs font-bold flex items-center justify-center text-slate-700 dark:text-slate-300"
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={() => handleWaterClick(1)}
                  className="w-5 h-5 rounded bg-cyan-500 hover:bg-cyan-600 text-xs font-bold flex items-center justify-center text-white"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Split Section: Today's Meals & Today's Workout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left (2 cols): Today's Meals Checklist */}
        <div className="lg:col-span-2 fit-card p-6 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <UtensilsCrossed className="w-5 h-5 text-emerald-500" />
                <span>Today's Meals</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Logged meals show green checkmarks and calculated calories.
              </p>
            </div>
            <button
              onClick={() => onNavigate('food-logger')}
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              <span>+ Log Food</span>
            </button>
          </div>

          <div className="space-y-3">
            {meals.map((m) => {
              const hasItems = m.items && m.items.length > 0;
              return (
                <div
                  key={m.mealType}
                  className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
                    hasItems
                      ? 'bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-500/30'
                      : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center ${
                        hasItems
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">{m.label}</span>
                        {hasItems && (
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            ({m.items.length} item{m.items.length > 1 ? 's' : ''})
                          </span>
                        )}
                      </div>
                      {hasItems ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-xs sm:max-w-md">
                          {m.items.map((it) => it.foodName).join(', ')}
                        </p>
                      ) : (
                        <p className="text-xs text-slate-400 italic mt-0.5">Nothing logged yet</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {Math.round(m.calories)} kcal
                      </span>
                      <div className="text-[11px] text-emerald-500 font-semibold">
                        {Math.round(m.protein * 10) / 10}g P
                      </div>
                    </div>
                    <button
                      onClick={() => onNavigate('food-logger', { defaultMeal: m.mealType })}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/10 transition-colors"
                      title={`Add food to ${m.label}`}
                    >
                      <PlusCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right (1 col): Today's Workout Routine Card */}
        <div className="fit-card p-6 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Dumbbell className="w-5 h-5 text-blue-500" />
                <span>Today's Workout</span>
              </h2>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-500">
                Scheduled
              </span>
            </div>

            {activeWorkoutDay ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/20">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    {activeWorkoutDay.dayName}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    Targets: <strong>{activeWorkoutDay.targetMuscles}</strong>
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Exercises</div>
                  {activeWorkoutDay.exercises?.slice(0, 4).map((ex, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs py-1.5 px-2 rounded-lg bg-slate-50 dark:bg-slate-900/50"
                    >
                      <span className="text-slate-800 dark:text-slate-200 font-medium truncate max-w-[170px]">
                        {ex.name}
                      </span>
                      <span className="text-slate-400 font-mono">
                        {ex.sets} × {ex.reps}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-400">
                No active workout routine configured.
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700/50">
            <button
              onClick={() => onNavigate('workout')}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold text-xs shadow-md shadow-blue-500/20 hover:opacity-95 transition-all flex items-center justify-center gap-1.5"
            >
              <span>Start Workout Tracker</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
