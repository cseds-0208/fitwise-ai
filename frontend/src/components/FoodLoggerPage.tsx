import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Search,
  Plus,
  Trash2,
  CheckCircle2,
  Utensils,
  Clock,
  Flame,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { api } from '../services/api';
import { FoodItem, ParsedFoodItem, MealCategoryData } from '../types';

interface FoodLoggerPageProps {
  initialMeal?: string;
  meals: MealCategoryData[];
  onLogged: () => void;
}

export const FoodLoggerPage: React.FC<FoodLoggerPageProps> = ({
  initialMeal = 'breakfast',
  meals,
  onLogged,
}) => {
  const [activeMode, setActiveMode] = useState<'ai' | 'manual'>('ai');
  const [selectedMeal, setSelectedMeal] = useState(initialMeal);

  // Natural Language AI State
  const [nlText, setNlText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parsedItems, setParsedItems] = useState<ParsedFoodItem[]>([]);
  const [aiSuccessMsg, setAiSuccessMsg] = useState<string | null>(null);

  // Manual Food Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [foodsList, setFoodsList] = useState<FoodItem[]>([]);
  const [loadingFoods, setLoadingFoods] = useState(false);
  const [selectedServingQty, setSelectedServingQty] = useState<Record<string, number>>({});

  useEffect(() => {
    loadFoods();
  }, [searchQuery, selectedCategory]);

  const loadFoods = async () => {
    setLoadingFoods(true);
    try {
      const res = await api.foods.search({
        search: searchQuery,
        category: selectedCategory,
      });
      setFoodsList(res.foods);
    } catch (err) {
      console.error('Failed to load foods:', err);
    } finally {
      setLoadingFoods(false);
    }
  };

  // AI Parse handler
  const handleParseFood = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nlText.trim()) return;
    setParsing(true);
    setAiSuccessMsg(null);
    try {
      const res = await api.ai.parseFood(nlText.trim());
      setParsedItems(res.items);
    } catch (err: any) {
      alert(err.message || 'Error parsing food with AI');
    } finally {
      setParsing(false);
    }
  };

  // Confirm and log parsed AI items
  const handleConfirmAiLog = async () => {
    if (parsedItems.length === 0) return;
    try {
      await api.meals.logBatch(selectedMeal, parsedItems);
      setParsedItems([]);
      setNlText('');
      setAiSuccessMsg(`Successfully added ${parsedItems.length} items to ${selectedMeal.replace('_', ' ')}!`);
      onLogged();
      setTimeout(() => setAiSuccessMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Error saving items to log');
    }
  };

  // Remove individual item from AI preview before confirming
  const handleRemovePreviewItem = (index: number) => {
    setParsedItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Update quantity in AI preview
  const handleUpdatePreviewQty = (index: number, newQty: number) => {
    if (newQty <= 0) return;
    setParsedItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const ratio = newQty / item.servingQuantity;
        return {
          ...item,
          servingQuantity: newQty,
          calories: Math.round(item.calories * ratio),
          protein: Math.round(item.protein * ratio * 10) / 10,
          carbs: Math.round(item.carbs * ratio * 10) / 10,
          fat: Math.round(item.fat * ratio * 10) / 10,
        };
      })
    );
  };

  // Manual Add Food
  const handleManualAdd = async (food: FoodItem) => {
    const qty = selectedServingQty[food.id] || 1.0;
    try {
      await api.meals.logItem({
        mealType: selectedMeal,
        foodId: food.id,
        foodName: food.name,
        servingQuantity: qty,
        servingUnit: food.servingUnit,
        calories: Math.round(food.calories * qty),
        protein: Math.round(food.protein * qty * 10) / 10,
        carbs: Math.round(food.carbs * qty * 10) / 10,
        fat: Math.round(food.fat * qty * 10) / 10,
        fiber: Math.round(food.fiber * qty * 10) / 10,
      });
      onLogged();
      alert(`Added ${food.name} (${qty}x) to ${selectedMeal.replace('_', ' ')}!`);
    } catch (err: any) {
      alert(err.message || 'Error logging food item.');
    }
  };

  // Delete Logged Food Item
  const handleDeleteLoggedItem = async (itemId: string) => {
    if (!confirm('Remove this food item from your daily log?')) return;
    try {
      await api.meals.deleteItem(itemId);
      onLogged();
    } catch (err: any) {
      alert(err.message || 'Error deleting item.');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Food & Calorie Logger
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Log your meals in plain English with AI or search our verified 100+ global food database.
          </p>
        </div>

        {/* Meal Category Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Logging to:</span>
          <select
            value={selectedMeal}
            onChange={(e) => setSelectedMeal(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold capitalize focus:ring-2 focus:ring-emerald-500"
          >
            <option value="breakfast">Breakfast</option>
            <option value="morning_snack">Morning Snack</option>
            <option value="lunch">Lunch</option>
            <option value="evening_snack">Evening Snack</option>
            <option value="dinner">Dinner</option>
          </select>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex items-center p-1 rounded-2xl bg-slate-200 dark:bg-slate-800/80 max-w-md">
        <button
          type="button"
          onClick={() => setActiveMode('ai')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition-all ${
            activeMode === 'ai'
              ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Sparkles className="w-4 h-4 text-emerald-500" />
          <span>Natural Language AI Logger</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveMode('manual')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition-all ${
            activeMode === 'manual'
              ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Search className="w-4 h-4 text-cyan-500" />
          <span>Manual Food Database Search</span>
        </button>
      </div>

      {/* SUCCESS BANNER */}
      {aiSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          <span>{aiSuccessMsg}</span>
        </div>
      )}

      {/* TAB 1: NATURAL LANGUAGE AI LOGGER */}
      {activeMode === 'ai' && (
        <div className="fit-card p-6 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white text-base">
                Natural Language Food Parser
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Type what you ate naturally. AI will detect items, calculate exact calories & protein, and let you review before saving!
              </p>
            </div>
          </div>

          <form onSubmit={handleParseFood} className="space-y-3">
            <textarea
              rows={3}
              value={nlText}
              onChange={(e) => setNlText(e.target.value)}
              placeholder="e.g. I ate 3 eggs, 2 chapatis and a bowl of dal for lunch"
              className="w-full p-4 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />

            {/* Example Prompt Chips */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400 font-semibold text-[11px] uppercase">Examples:</span>
              {[
                'I ate 3 eggs, 2 chapatis and a bowl of dal',
                '200g chicken breast with 1 cup brown rice and broccoli',
                '1 scoop whey protein, 1 banana and a glass of milk',
                '2 slices of cheese pizza and a chocolate chip cookie',
              ].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setNlText(chip)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700/60 hover:bg-emerald-500/10 hover:text-emerald-500 text-xs text-slate-600 dark:text-slate-300 transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={parsing || !nlText.trim()}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-sm shadow-md shadow-emerald-500/20 hover:opacity-95 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{parsing ? 'Analyzing Foods...' : 'Analyze & Detect Foods'}</span>
              </button>
            </div>
          </form>

          {/* AI Detection Preview List */}
          {parsedItems.length > 0 && (
            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Detected Foods ({parsedItems.length})</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Review and adjust portions if needed before confirming.
                  </p>
                </div>
                <div className="text-right text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Total: {parsedItems.reduce((acc, curr) => acc + curr.calories, 0)} kcal
                  </span>
                  <div className="text-emerald-500 font-bold">
                    {Math.round(parsedItems.reduce((acc, curr) => acc + curr.protein, 0) * 10) / 10}g Protein
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {parsedItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex-1">
                      <span className="font-bold text-slate-900 dark:text-white text-sm">
                        {item.foodName}
                      </span>
                      <span className="text-slate-400 ml-2 text-xs">
                        ({item.servingUnit})
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Quantity Editor */}
                      <div className="flex items-center gap-1">
                        <span className="text-slate-400 text-[11px]">Qty:</span>
                        <input
                          type="number"
                          step="0.5"
                          min="0.5"
                          max="20"
                          value={item.servingQuantity}
                          onChange={(e) => handleUpdatePreviewQty(idx, Number(e.target.value))}
                          className="w-14 px-1.5 py-1 text-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                        />
                      </div>

                      {/* Macros Breakdown */}
                      <div className="font-mono text-right min-w-[130px]">
                        <span className="font-bold text-slate-900 dark:text-white">{item.calories} kcal</span>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="text-emerald-500 font-semibold">{item.protein}g P</span> • {item.carbs}g C • {item.fat}g F
                        </div>
                      </div>

                      {/* Remove */}
                      <button
                        type="button"
                        onClick={() => handleRemovePreviewItem(idx)}
                        className="text-slate-400 hover:text-red-500 p-1"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleConfirmAiLog}
                  className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-md shadow-emerald-500/20 transition-all flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm & Add to {selectedMeal.replace('_', ' ').toUpperCase()}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MANUAL FOOD SEARCH LOGGER */}
      {activeMode === 'manual' && (
        <div className="fit-card p-6 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search food by name (e.g. egg, chicken, oats, rice, banana)..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-semibold"
            >
              <option value="all">All Categories</option>
              <option value="protein">Protein Sources</option>
              <option value="carbohydrates">Complex Carbs</option>
              <option value="healthy_fats">Healthy Fats & Nuts</option>
              <option value="vegetables">Vegetables</option>
              <option value="fruits">Fruits</option>
              <option value="dairy">Dairy</option>
              <option value="snacks_sweets">Snacks & Cravings</option>
            </select>
          </div>

          {/* Foods Grid */}
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {loadingFoods ? (
              <div className="py-8 text-center text-xs text-slate-400">Loading food database...</div>
            ) : foodsList.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">No foods found matching query.</div>
            ) : (
              foodsList.map((food) => {
                const qty = selectedServingQty[food.id] || 1.0;
                return (
                  <div
                    key={food.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white text-sm">
                          {food.name}
                        </span>
                        {food.isVegetarian && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500">
                            VEG
                          </span>
                        )}
                      </div>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        Base: {food.servingSize} {food.servingUnit} • {food.calories} kcal ({food.protein}g P, {food.carbs}g C, {food.fat}g F)
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Qty Multiplier */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedServingQty((prev) => ({
                              ...prev,
                              [food.id]: Math.max(0.5, (prev[food.id] || 1.0) - 0.5),
                            }))
                          }
                          className="w-6 h-6 rounded bg-slate-200 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-bold">{qty}x</span>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedServingQty((prev) => ({
                              ...prev,
                              [food.id]: (prev[food.id] || 1.0) + 0.5,
                            }))
                          }
                          className="w-6 h-6 rounded bg-slate-200 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right min-w-[75px]">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {Math.round(food.calories * qty)} kcal
                        </span>
                        <div className="text-emerald-500 font-semibold text-[11px]">
                          {Math.round(food.protein * qty * 10) / 10}g P
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleManualAdd(food)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-sm transition-all"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TODAY'S LOGGED FOODS OVERVIEW TABLE */}
      <div className="fit-card p-6 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Utensils className="w-5 h-5 text-emerald-500" />
          <span>Today's Logged Meals & Items</span>
        </h2>

        <div className="space-y-4">
          {meals.map((meal) => (
            <div
              key={meal.mealType}
              className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 dark:text-white text-sm capitalize">
                    {meal.label}
                  </span>
                  <span className="text-xs text-slate-400">
                    ({meal.items?.length || 0} items)
                  </span>
                </div>
                <div className="text-xs font-bold">
                  <span className="text-slate-900 dark:text-white">{Math.round(meal.calories)} kcal</span>
                  <span className="text-emerald-500 ml-2">({Math.round(meal.protein * 10) / 10}g Protein)</span>
                </div>
              </div>

              {meal.items && meal.items.length > 0 ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {meal.items.map((item) => (
                    <div key={item.id} className="py-2 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {item.foodName}
                        </span>
                        <span className="text-slate-400 ml-2">
                          ({item.servingQuantity} × {item.servingUnit})
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-mono text-slate-700 dark:text-slate-300">
                          {Math.round(item.calories)} kcal
                        </span>
                        <span className="font-mono text-emerald-500 font-semibold">
                          {item.protein}g P
                        </span>
                        <button
                          onClick={() => handleDeleteLoggedItem(item.id)}
                          className="text-slate-400 hover:text-red-500 p-1"
                          title="Delete item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-2 text-xs text-slate-400 italic">No food logged for this meal yet.</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
