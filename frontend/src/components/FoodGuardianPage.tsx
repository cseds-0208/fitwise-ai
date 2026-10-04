import React, { useState } from 'react';
import {
  ShieldCheck,
  HeartPulse,
  Calendar,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Flame,
  Info,
  Layers,
} from 'lucide-react';
import { api } from '../services/api';
import { FoodGuardianAdvice, CravingAnalysis, TomorrowPlan } from '../types';

interface FoodGuardianPageProps {
  initialQuery?: string;
}

export const FoodGuardianPage: React.FC<FoodGuardianPageProps> = ({ initialQuery = '' }) => {
  const [activeTab, setActiveTab] = useState<'guardian' | 'craving' | 'tomorrow'>('guardian');

  // Guardian State
  const [guardianQuery, setGuardianQuery] = useState(initialQuery);
  const [guardianLoading, setGuardianLoading] = useState(false);
  const [guardianAdvice, setGuardianAdvice] = useState<FoodGuardianAdvice | null>(null);
  const [userCtx, setUserCtx] = useState<any>(null);

  // Craving State
  const [selectedCraving, setSelectedCraving] = useState('Pizza');
  const [cravingInput, setCravingInput] = useState('');
  const [cravingLoading, setCravingLoading] = useState(false);
  const [cravingResult, setCravingResult] = useState<CravingAnalysis | null>(null);

  // Tomorrow Planner State
  const [eventInput, setEventInput] = useState('');
  const [tomorrowLoading, setTomorrowLoading] = useState(false);
  const [tomorrowPlan, setTomorrowPlan] = useState<TomorrowPlan | null>(null);

  // 1. Consult Food Guardian
  const handleConsultGuardian = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guardianQuery.trim()) return;
    setGuardianLoading(true);
    try {
      const res = await api.ai.consultFoodGuardian(guardianQuery.trim());
      setGuardianAdvice(res.advice);
      setUserCtx(res.userContext);
    } catch (err: any) {
      alert(err.message || 'Error querying Food Guardian.');
    } finally {
      setGuardianLoading(false);
    }
  };

  // 2. Analyze Craving
  const handleAnalyzeCraving = async (cravingToAnalyze: string) => {
    setCravingLoading(true);
    setCravingResult(null);
    try {
      const res = await api.ai.analyzeCraving(cravingToAnalyze);
      setCravingResult(res.analysis);
    } catch (err: any) {
      alert(err.message || 'Error analyzing craving.');
    } finally {
      setCravingLoading(false);
    }
  };

  // 3. Plan Tomorrow
  const handlePlanTomorrow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventInput.trim()) return;
    setTomorrowLoading(true);
    setTomorrowPlan(null);
    try {
      const res = await api.ai.planTomorrow(eventInput.trim());
      setTomorrowPlan(res.plan);
    } catch (err: any) {
      alert(err.message || 'Error generating tomorrow strategy.');
    } finally {
      setTomorrowLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-emerald-600/90 via-teal-700/90 to-cyan-800/90 text-white shadow-xl shadow-emerald-500/10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase tracking-wider backdrop-blur-sm mb-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>FitWise Flagship AI Hub</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
          AI Food Guardian & Cravings Hub
        </h1>
        <p className="text-sm sm:text-base text-emerald-100 mt-1 max-w-2xl">
          “Before you eat it, ask your AI.” Make stress-free food decisions without guilt or restriction.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center p-1 rounded-2xl bg-slate-200 dark:bg-slate-800/80 max-w-lg">
        <button
          type="button"
          onClick={() => setActiveTab('guardian')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'guardian'
              ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Food Guardian</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('craving')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'craving'
              ? 'bg-white dark:bg-slate-900 text-rose-500 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <HeartPulse className="w-4 h-4 text-rose-500" />
          <span>“I’m Craving…”</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tomorrow')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'tomorrow'
              ? 'bg-white dark:bg-slate-900 text-purple-500 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Calendar className="w-4 h-4 text-purple-500" />
          <span>Tomorrow Planner</span>
        </button>
      </div>

      {/* TAB 1: FOOD GUARDIAN */}
      {activeTab === 'guardian' && (
        <div className="fit-card p-6 sm:p-8 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 dark:text-white text-lg">
                Ask Before You Eat: Supportive AI Advice
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                FitWise AI never forbids or shames food. It calculates your exact remaining macros and guides your portions.
              </p>
            </div>
          </div>

          <form onSubmit={handleConsultGuardian} className="space-y-3">
            <textarea
              rows={3}
              value={guardianQuery}
              onChange={(e) => setGuardianQuery(e.target.value)}
              placeholder="e.g. I already ate pizza and fries for lunch. Can I have ice cream tonight? or Can I eat 2 slices of pepperoni pizza?"
              className="w-full p-4 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />

            {/* Quick Chips */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400 font-semibold text-[11px] uppercase">Common inquiries:</span>
              {[
                'Can I eat pizza tonight?',
                'I am craving chocolate right now',
                'Can I eat a cheeseburger after workout?',
                'I ate pizza & fries for lunch. Can I have ice cream?',
              ].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setGuardianQuery(chip)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700/60 hover:bg-emerald-500/10 hover:text-emerald-500 text-xs text-slate-600 dark:text-slate-300 transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={guardianLoading || !guardianQuery.trim()}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-sm shadow-md shadow-emerald-500/20 hover:opacity-95 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{guardianLoading ? 'Analyzing Context...' : 'Consult Food Guardian'}</span>
              </button>
            </div>
          </form>

          {/* Advice Output Card */}
          {guardianAdvice && (
            <div className="p-6 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 space-y-4 animate-fade-in text-slate-900 dark:text-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500 text-white shadow-sm">
                  {guardianAdvice.verdictTitle}
                </span>
                {userCtx && (
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Remaining: {userCtx.remainingCalories} kcal • {userCtx.remainingProtein}g Protein
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  {guardianAdvice.headline}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  {guardianAdvice.advice}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-emerald-500/20 text-xs">
                <div className="p-3.5 rounded-2xl bg-white/60 dark:bg-slate-900/60">
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 block mb-1">
                    Portion Suggestion
                  </span>
                  <p className="text-slate-700 dark:text-slate-300">{guardianAdvice.portionSuggestion}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/60 dark:bg-slate-900/60">
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 block mb-1">
                    Estimated Nutrition
                  </span>
                  <p className="text-slate-700 dark:text-slate-300 font-mono">
                    ~{guardianAdvice.nutritionalImpact.calories} kcal • {guardianAdvice.nutritionalImpact.protein}g Protein • {guardianAdvice.nutritionalImpact.carbs}g C • {guardianAdvice.nutritionalImpact.fat}g F
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/60 dark:bg-slate-900/60">
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 block mb-1">
                    Rest of Day Strategy
                  </span>
                  <p className="text-slate-700 dark:text-slate-300">{guardianAdvice.restOfDayStrategy}</p>
                </div>
              </div>

              {guardianAdvice.healthyAlternatives?.length > 0 && (
                <div className="pt-3 border-t border-emerald-500/20">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 block mb-1">
                    Smart Swaps & Satisfying Alternatives:
                  </span>
                  <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
                    {guardianAdvice.healthyAlternatives.map((alt, i) => (
                      <li key={i}>{alt}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CRAVING MODE ("I'M CRAVING...") */}
      {activeTab === 'craving' && (
        <div className="fit-card p-6 sm:p-8 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center font-bold">
              <HeartPulse className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 dark:text-white text-lg">
                Dedicated “I’m Craving…” Analyzer
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pick a craving or type your own. Get an instant 5-point blueprint to satisfy it safely.
              </p>
            </div>
          </div>

          {/* Quick Craving Selector Chips */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {['Pizza', 'Burger', 'Chocolate', 'Ice Cream', 'Chips', 'Fried Food', 'Sweets'].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setSelectedCraving(item);
                  handleAnalyzeCraving(item);
                }}
                className={`py-3 px-3 rounded-2xl text-xs font-bold border text-center transition-all ${
                  selectedCraving === item
                    ? 'border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:border-rose-300'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {/* Custom Craving Input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={cravingInput}
              onChange={(e) => setCravingInput(e.target.value)}
              placeholder="Or enter custom craving (e.g. Biryani, donuts, mozzarella sticks)..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm"
            />
            <button
              type="button"
              disabled={cravingLoading || !cravingInput.trim()}
              onClick={() => {
                setSelectedCraving(cravingInput);
                handleAnalyzeCraving(cravingInput);
              }}
              className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs shadow-md shadow-rose-500/20 transition-all disabled:opacity-50"
            >
              Analyze
            </button>
          </div>

          {/* 5-Point Craving Breakdown Card */}
          {cravingResult && (
            <div className="p-6 rounded-3xl bg-rose-500/10 border border-rose-500/30 space-y-4 animate-fade-in text-slate-900 dark:text-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-500 text-white">
                  Craving: {cravingResult.craving}
                </span>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  Fits Today: {cravingResult.canFit ? '✅ Yes' : '⚡ With portion mindfulness'}
                </span>
              </div>

              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                {cravingResult.verdict}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
                <div className="p-3.5 rounded-2xl bg-white/60 dark:bg-slate-900/60">
                  <strong className="text-rose-600 dark:text-rose-400 block mb-1">
                    1. Estimated Nutritional Impact
                  </strong>
                  <span className="font-mono text-slate-700 dark:text-slate-300">
                    ~{cravingResult.estimatedImpact.calories} kcal • {cravingResult.estimatedImpact.protein}g Protein • {cravingResult.estimatedImpact.carbs}g Carbs • {cravingResult.estimatedImpact.fat}g Fat
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/60 dark:bg-slate-900/60">
                  <strong className="text-rose-600 dark:text-rose-400 block mb-1">
                    2. Recommended Portion Size
                  </strong>
                  <span className="text-slate-700 dark:text-slate-300">
                    {cravingResult.portionSuggestion}
                  </span>
                </div>
              </div>

              {/* Healthier Alternatives */}
              <div className="pt-3 border-t border-rose-500/20">
                <strong className="text-xs font-bold text-rose-600 dark:text-rose-400 block mb-2">
                  3. Healthier High-Satisfaction Alternatives:
                </strong>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {cravingResult.healthyAlternatives?.map((alt, i) => (
                    <div key={i} className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-xs">
                      <div className="font-bold text-slate-900 dark:text-white">{alt.name}</div>
                      <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">{alt.description}</p>
                      <div className="font-mono text-emerald-500 font-bold mt-1">
                        {alt.calories} kcal • {alt.protein}g Protein
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Balancing the Rest of the Day */}
              <div className="pt-3 border-t border-rose-500/20 text-xs">
                <strong className="text-rose-600 dark:text-rose-400 block mb-1">
                  4. Balancing the Rest of the Day:
                </strong>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {cravingResult.balanceStrategy}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: TOMORROW PLANNER */}
      {activeTab === 'tomorrow' && (
        <div className="fit-card p-6 sm:p-8 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/15 text-purple-500 flex items-center justify-center font-bold">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 dark:text-white text-lg">
                Tomorrow Event & Party Planner
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Heading to a birthday party, wedding buffet, or restaurant dinner? Get an actionable gameplan without extreme fasting.
              </p>
            </div>
          </div>

          <form onSubmit={handlePlanTomorrow} className="space-y-3">
            <textarea
              rows={3}
              value={eventInput}
              onChange={(e) => setEventInput(e.target.value)}
              placeholder="e.g. Tomorrow I have a friend's birthday party and I will probably eat pizza and birthday cake."
              className="w-full p-4 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400 font-semibold text-[11px] uppercase">Quick events:</span>
              {[
                'Tomorrow birthday party with pizza and cake',
                'Family barbecue dinner on Saturday',
                'Italian restaurant dinner with pasta and wine',
                'All-you-can-eat buffet with colleagues',
              ].map((ev) => (
                <button
                  key={ev}
                  type="button"
                  onClick={() => setEventInput(ev)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700/60 hover:bg-purple-500/10 hover:text-purple-500 text-xs text-slate-600 dark:text-slate-300 transition-colors"
                >
                  {ev}
                </button>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={tomorrowLoading || !eventInput.trim()}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold text-sm shadow-md shadow-purple-500/20 hover:opacity-95 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>{tomorrowLoading ? 'Preparing Strategy...' : 'Generate Tomorrow Strategy'}</span>
              </button>
            </div>
          </form>

          {/* Tomorrow Plan Card */}
          {tomorrowPlan && (
            <div className="p-6 rounded-3xl bg-purple-500/10 border border-purple-500/30 space-y-4 animate-fade-in text-slate-900 dark:text-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-purple-500 text-white">
                  Event Strategy
                </span>
              </div>

              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                {tomorrowPlan.headline}
              </h3>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-white/60 dark:bg-slate-900/60">
                  <strong className="text-purple-600 dark:text-purple-400 block mb-1">
                    Pre-Event Eating Strategy:
                  </strong>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {tomorrowPlan.preEventStrategy}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/60 dark:bg-slate-900/60">
                  <strong className="text-purple-600 dark:text-purple-400 block mb-1">
                    Protein Priority:
                  </strong>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {tomorrowPlan.proteinPriority}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/60 dark:bg-slate-900/60">
                  <strong className="text-purple-600 dark:text-purple-400 block mb-1">
                    Portion & Beverage Guidance:
                  </strong>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {tomorrowPlan.eventPortionAdvice}
                  </p>
                </div>

                {tomorrowPlan.betterChoiceTips?.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-white/60 dark:bg-slate-900/60">
                    <strong className="text-purple-600 dark:text-purple-400 block mb-1">
                      Pro Tips:
                    </strong>
                    <ul className="list-disc list-inside space-y-0.5 text-slate-700 dark:text-slate-300">
                      {tomorrowPlan.betterChoiceTips.map((tip, idx) => (
                        <li key={idx}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="p-3.5 rounded-2xl bg-white/60 dark:bg-slate-900/60">
                  <strong className="text-purple-600 dark:text-purple-400 block mb-1">
                    Post-Event / Next-Day Balance (No Starvation):
                  </strong>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {tomorrowPlan.restOfDayBalance}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
