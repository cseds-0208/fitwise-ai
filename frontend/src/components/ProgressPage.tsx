import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Scale,
  Plus,
  Flame,
  Dumbbell,
  CheckCircle2,
  Calendar,
  Layers,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { ProgressResponse, UserProfile, NutritionTarget } from '../types';

interface ProgressPageProps {
  profile: UserProfile | null;
  target: NutritionTarget | null;
}

export const ProgressPage: React.FC<ProgressPageProps> = ({ profile, target }) => {
  const [progressData, setProgressData] = useState<ProgressResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);

  // New log form state
  const [weightInput, setWeightInput] = useState(profile?.weightKg?.toString() || '70');
  const [waistInput, setWaistInput] = useState('');
  const [chestInput, setChestInput] = useState('');
  const [armsInput, setArmsInput] = useState('');
  const [hipsInput, setHipsInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [savingLog, setSavingLog] = useState(false);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    setLoading(true);
    try {
      const res = await api.progress.getHistory(14);
      setProgressData(res);
    } catch (err) {
      console.error('Failed to load progress history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingLog(true);
    try {
      await api.progress.log({
        weightKg: Number(weightInput),
        waistCm: waistInput ? Number(waistInput) : undefined,
        chestCm: chestInput ? Number(chestInput) : undefined,
        armsCm: armsInput ? Number(armsInput) : undefined,
        hipsCm: hipsInput ? Number(hipsInput) : undefined,
        notes: notesInput.trim() || undefined,
      });
      setIsLogModalOpen(false);
      await loadProgress();
    } catch (err: any) {
      alert(err.message || 'Error saving progress log.');
    } finally {
      setSavingLog(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-sm text-slate-400">
        <TrendingUp className="w-8 h-8 text-emerald-500 animate-spin mx-auto mb-2" />
        <span>Loading progress analytics...</span>
      </div>
    );
  }

  const trend = progressData?.trendData || [];
  const weights = trend.map((t) => t.weightKg).filter((w): w is number => w !== null);
  const minWeight = weights.length > 0 ? Math.min(...weights) - 1 : 60;
  const maxWeight = weights.length > 0 ? Math.max(...weights) + 1 : 80;
  const weightRange = Math.max(1, maxWeight - minWeight);

  // SVG Chart Dimensions
  const chartWidth = 600;
  const chartHeight = 180;
  const paddingX = 30;
  const paddingY = 20;

  // Generate SVG points for Weight Trend
  const validWeightDays = trend.filter((t) => t.weightKg !== null);
  const weightPoints = validWeightDays.map((d, idx) => {
    const x = paddingX + (idx / Math.max(1, validWeightDays.length - 1)) * (chartWidth - paddingX * 2);
    const y =
      chartHeight -
      paddingY -
      (((d.weightKg as number) - minWeight) / weightRange) * (chartHeight - paddingY * 2);
    return `${x},${y}`;
  });

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Progress Analytics</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Weight, Calorie & Consistency History
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track your 14-day body transformations and weekly nutritional adherence.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsLogModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-500/20 hover:opacity-95 transition-all"
        >
          <Scale className="w-4 h-4" />
          <span>+ Log Today's Weight</span>
        </button>
      </div>

      {/* Metric Cards Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="fit-card p-5 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Current Weight</div>
          <div className="text-3xl font-black text-slate-900 dark:text-white">
            {progressData?.currentWeight || profile?.weightKg || 70} <span className="text-sm font-normal text-slate-400">kg</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Change since baseline: <strong className={progressData && progressData.weightChange > 0 ? 'text-emerald-500' : 'text-blue-500'}>{progressData?.weightChange || 0} kg</strong>
          </div>
        </div>

        <div className="fit-card p-5 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Target Calorie Floor</div>
          <div className="text-3xl font-black text-slate-900 dark:text-white">
            {target?.dailyCalories || 2000} <span className="text-sm font-normal text-slate-400">kcal</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Calculated via Mifflin-St Jeor Formula
          </div>
        </div>

        <div className="fit-card p-5 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Daily Protein Target</div>
          <div className="text-3xl font-black text-slate-900 dark:text-white">
            {target?.dailyProteinGrams || 150} <span className="text-sm font-normal text-slate-400">g</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Goal: <strong className="capitalize">{profile?.fitnessGoal.replace('_', ' ')}</strong>
          </div>
        </div>
      </div>

      {/* CHART 1: Weight Progress Trend Line Chart */}
      <div className="fit-card p-6 sm:p-8 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-emerald-500" />
            <h2 className="font-extrabold text-slate-900 dark:text-white text-base">
              Weight Trend Over Time (14 Days)
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Range: {minWeight.toFixed(1)}kg – {maxWeight.toFixed(1)}kg
          </span>
        </div>

        {validWeightDays.length > 1 ? (
          <div className="w-full overflow-x-auto py-2">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="w-full h-44 overflow-visible text-xs"
            >
              {/* Grid Lines */}
              <line
                x1={paddingX}
                y1={paddingY}
                x2={chartWidth - paddingX}
                y2={paddingY}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeDasharray="4 4"
              />
              <line
                x1={paddingX}
                y1={chartHeight / 2}
                x2={chartWidth - paddingX}
                y2={chartHeight / 2}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeDasharray="4 4"
              />
              <line
                x1={paddingX}
                y1={chartHeight - paddingY}
                x2={chartWidth - paddingX}
                y2={chartHeight - paddingY}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
              />

              {/* Trend Polyline */}
              <polyline
                fill="none"
                stroke="#10b981"
                strokeWidth="3"
                points={weightPoints.join(' ')}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Data points */}
              {validWeightDays.map((d, idx) => {
                const [x, y] = weightPoints[idx].split(',').map(Number);
                return (
                  <g key={idx}>
                    <circle cx={x} cy={y} r="4" fill="#10b981" className="shadow" />
                    <text
                      x={x}
                      y={y - 8}
                      textAnchor="middle"
                      className="fill-slate-600 dark:fill-slate-300 font-mono text-[10px] font-bold"
                    >
                      {d.weightKg}
                    </text>
                    <text
                      x={x}
                      y={chartHeight - 4}
                      textAnchor="middle"
                      className="fill-slate-400 text-[9px]"
                    >
                      {d.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-slate-400">
            Log at least two weight entries to generate your interactive weight trend line!
          </div>
        )}
      </div>

      {/* CHART 2: Daily Caloric Adherence Chart */}
      <div className="fit-card p-6 sm:p-8 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Flame className="w-5 h-5 text-orange-500" />
            <h2 className="font-extrabold text-slate-900 dark:text-white text-base">
              Caloric Adherence vs Target ({target?.dailyCalories} kcal)
            </h2>
          </div>
          <span className="text-xs text-emerald-500 font-semibold">
            Target Adherence
          </span>
        </div>

        {/* Bar Chart Visual */}
        <div className="grid grid-cols-7 sm:grid-cols-14 gap-2 pt-2 items-end h-44">
          {trend.map((d, idx) => {
            const targetCals = d.targetCalories || 2000;
            const consumed = d.caloriesConsumed || 0;
            const heightPercent = Math.min(100, Math.round((consumed / (targetCals * 1.3)) * 100));
            const isToday = idx === trend.length - 1;

            return (
              <div key={idx} className="flex flex-col items-center h-full justify-end group relative">
                {/* Tooltip */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-10 bg-slate-900 text-white text-[10px] py-1 px-2 rounded-lg whitespace-nowrap z-10 pointer-events-none shadow-lg">
                  {consumed} / {targetCals} kcal
                </div>

                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-t-lg h-32 flex items-end overflow-hidden">
                  <div
                    className={`w-full rounded-t-lg transition-all duration-500 ${
                      consumed > 0
                        ? consumed <= targetCals + 100 && consumed >= targetCals - 200
                          ? 'bg-emerald-500'
                          : 'bg-orange-500'
                        : 'bg-transparent'
                    }`}
                    style={{ height: `${heightPercent}%` }}
                  ></div>
                </div>

                <span className={`text-[10px] mt-1 font-mono ${isToday ? 'font-bold text-emerald-500' : 'text-slate-400'}`}>
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* LOG WEIGHT MODAL */}
      {isLogModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 overflow-hidden">
            <button
              onClick={() => setIsLogModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                Log Weight & Measurements
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Record your latest weigh-in to keep your progress chart accurate.
              </p>
            </div>

            <form onSubmit={handleSaveProgress} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Weight (kg) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Waist (cm)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={waistInput}
                    onChange={(e) => setWaistInput(e.target.value)}
                    placeholder="e.g. 82"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Chest (cm)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={chestInput}
                    onChange={(e) => setChestInput(e.target.value)}
                    placeholder="e.g. 102"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Notes
                </label>
                <input
                  type="text"
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="e.g. Feeling strong, good recovery"
                  className="w-full px-4 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={savingLog}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-sm shadow-md shadow-emerald-500/20 hover:opacity-95 transition-all disabled:opacity-50"
              >
                {savingLog ? 'Saving...' : 'Save Progress Record'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
