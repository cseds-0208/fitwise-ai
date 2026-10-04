import React, { useState, useEffect } from 'react';
import {
  UtensilsCrossed,
  RefreshCw,
  Sparkles,
  ArrowRightLeft,
  X,
  CheckCircle2,
  AlertCircle,
  Flame,
} from 'lucide-react';
import { api } from '../services/api';
import { DietPlan, DietMealItem, FoodAlternative } from '../types';

export const DietPlanPage: React.FC = () => {
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);

  // Replacement modal state
  const [replacingItem, setReplacingItem] = useState<DietMealItem | null>(null);
  const [alternatives, setAlternatives] = useState<FoodAlternative[]>([]);
  const [loadingAlternatives, setLoadingAlternatives] = useState(false);
  const [replacementSuccess, setReplacementSuccess] = useState<string | null>(null);

  useEffect(() => {
    loadDietPlan();
  }, []);

  const loadDietPlan = async () => {
    setLoading(true);
    try {
      const res = await api.diet.getActive();
      setDietPlan(res.plan);
    } catch (err) {
      console.error('Failed to load diet plan:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async () => {
    if (!confirm('Regenerate a brand new 5-meal daily plan based on your current profile and targets?')) return;
    setRegenerating(true);
    try {
      const res = await api.diet.regenerate();
      setDietPlan(res.plan);
    } catch (err: any) {
      alert(err.message || 'Failed to regenerate diet plan.');
    } finally {
      setRegenerating(false);
    }
  };

  const handleOpenReplaceModal = async (item: DietMealItem) => {
    setReplacingItem(item);
    setLoadingAlternatives(true);
    setAlternatives([]);
    try {
      const res = await api.diet.getAlternatives(item.id);
      setAlternatives(res.alternatives);
    } catch (err: any) {
      alert(err.message || 'Error fetching food alternatives.');
    } finally {
      setLoadingAlternatives(false);
    }
  };

  const handleSelectAlternative = async (alt: FoodAlternative) => {
    if (!replacingItem) return;
    try {
      await api.diet.replaceItem(replacingItem.id, alt);
      setReplacementSuccess(`Replaced ${replacingItem.name} with ${alt.name}!`);
      setReplacingItem(null);
      await loadDietPlan();
      setTimeout(() => setReplacementSuccess(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to replace item.');
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-sm text-slate-400">
        <UtensilsCrossed className="w-8 h-8 text-emerald-500 animate-spin mx-auto mb-2" />
        <span>Loading your personalized diet plan...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>5-Meal Daily Nutrition Strategy</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {dietPlan?.title || 'Personalized Daily Diet Plan'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Targets: <strong>{dietPlan?.targetCalories} kcal</strong> • <strong>{dietPlan?.targetProtein}g Protein</strong> • <strong>{dietPlan?.targetCarbs}g Carbs</strong> • <strong>{dietPlan?.targetFat}g Fat</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={handleRegenerate}
          disabled={regenerating}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-bold shadow-sm hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 text-emerald-500 ${regenerating ? 'animate-spin' : ''}`} />
          <span>{regenerating ? 'Regenerating...' : 'Regenerate Plan'}</span>
        </button>
      </div>

      {/* Success Notification */}
      {replacementSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          <span>{replacementSuccess}</span>
        </div>
      )}

      {/* Meals Grid */}
      <div className="space-y-4">
        {dietPlan?.meals?.map((meal) => (
          <div
            key={meal.id}
            className="fit-card p-5 sm:p-6 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800"
          >
            {/* Meal Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800 gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {meal.mealType.replace('_', ' ')}
                </span>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {meal.title}
                </h3>
              </div>

              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="font-bold text-slate-900 dark:text-white">
                  {Math.round(meal.totalCalories)} kcal
                </span>
                <span className="text-emerald-500 font-bold">
                  {Math.round(meal.totalProtein * 10) / 10}g Protein
                </span>
                <span className="text-slate-400 hidden sm:inline">
                  • {Math.round(meal.totalCarbs)}g C • {Math.round(meal.totalFat)}g F
                </span>
              </div>
            </div>

            {/* Food Items List */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {meal.items?.map((item) => (
                <div
                  key={item.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white text-sm">
                      {item.name}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 ml-2">
                      ({item.quantity} {item.unit})
                    </span>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="font-mono text-slate-700 dark:text-slate-300">
                      <strong>{Math.round(item.calories)}</strong> kcal •{' '}
                      <span className="text-emerald-500 font-semibold">{item.protein}g P</span>
                    </div>

                    {/* Single-Click Replace Food Button */}
                    <button
                      type="button"
                      onClick={() => handleOpenReplaceModal(item)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-500/50 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-emerald-500 transition-all font-semibold"
                      title="Replace with macro-matched alternatives"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Replace</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* REPLACE FOOD MODAL */}
      {replacingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 overflow-hidden">
            <button
              onClick={() => setReplacingItem(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
                Smart Food Replacement Engine
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                Replace “{replacingItem.name}”
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Current Item: {replacingItem.quantity} {replacingItem.unit} • {replacingItem.calories} kcal • {replacingItem.protein}g Protein
              </p>
            </div>

            {loadingAlternatives ? (
              <div className="py-12 text-center text-xs text-slate-400">
                Finding macro-matched alternatives...
              </div>
            ) : alternatives.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No direct alternative found in the current cuisine/diet filter.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {alternatives.map((alt) => (
                  <div
                    key={alt.foodId}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-center justify-between gap-3 hover:border-emerald-500 transition-all text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white text-sm">
                        {alt.name}
                      </div>
                      <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                        {alt.reason}
                      </div>
                      <div className="text-slate-400 text-[11px] mt-0.5">
                        Portion: {alt.quantity} {alt.unit} • {alt.calories} kcal ({alt.protein}g P, {alt.carbs}g C, {alt.fat}g F)
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectAlternative(alt)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-sm whitespace-nowrap transition-all"
                    >
                      Choose Swap
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
