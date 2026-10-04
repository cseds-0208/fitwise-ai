import React from 'react';
import {
  ShieldCheck,
  Sparkles,
  Zap,
  Utensils,
  Dumbbell,
  HeartPulse,
  ArrowRight,
  CheckCircle2,
  Lock,
  Globe2,
} from 'lucide-react';
import { MedicalDisclaimerBanner } from './MedicalDisclaimerBanner';

interface LandingPageProps {
  onStart: () => void;
  onDemo: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStart, onDemo }) => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 flex flex-col selection:bg-emerald-500 selection:text-white">
      <MedicalDisclaimerBanner />

      {/* Top Header */}
      <header className="border-b border-slate-200 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white font-extrabold text-xl">
              FW
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
                FitWise<span className="text-emerald-500">.AI</span>
              </span>
              <span className="ml-2 hidden sm:inline text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                College Capstone Edition
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onDemo}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 transition-all shadow-sm"
            >
              <Zap className="w-4 h-4 text-emerald-500" />
              <span>1-Click Live Demo</span>
            </button>
            <button
              onClick={onStart}
              className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:opacity-90 transition-all shadow-md shadow-emerald-500/20"
            >
              Sign In / Sign Up
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto text-center relative z-10">
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm font-bold mb-6 animate-pulse">
              <ShieldCheck className="w-4 h-4" />
              <span>THE CORE PHILOSOPHY</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.1] mb-6">
              “Before you eat it, <br />
              <span className="bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 bg-clip-text text-transparent">
                ask your AI.”
              </span>
            </h1>

            <p className="text-base sm:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed mb-10">
              FitWise AI understands your fitness goals and daily macros, tracks what you eat in natural language, recommends healthy meal plans with 1-click food swaps, and acts as your non-judgmental AI Food Guardian before you take a bite.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto mb-12">
              <button
                onClick={onDemo}
                className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-base font-bold shadow-xl shadow-emerald-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <Zap className="w-5 h-5" />
                <span>Explore Live Demo</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
              <button
                onClick={onStart}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-base font-semibold hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-all shadow-sm"
              >
                Create Account
              </button>
            </div>

            {/* Quick Badges */}
            <div className="flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Mifflin-St Jeor Engine</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>100+ Global Cuisines</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Non-Judgmental AI Coach</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Zero Hardcoded Data</span>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Cards Grid */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Designed for Real Humans. Engineered with AI.
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm sm:text-base">
              Explore how FitWise AI transforms nutrition tracking into a stress-free, empowering habit.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Card 1 */}
            <div className="fit-card p-6 rounded-2xl bg-white/60 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  AI Food Guardian
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Ask before eating: <em>“Can I eat pizza tonight?”</em> The AI calculates your exact remaining calories, protein, and goal, providing supportive, non-judgmental portion suggestions.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/50 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Never shames junk food →
              </div>
            </div>

            {/* Card 2 */}
            <div className="fit-card p-6 rounded-2xl bg-white/60 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  Natural Language Logging
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Type naturally: <em>“I ate 3 eggs, 2 chapatis, and a bowl of dal.”</em> The AI identifies items and calculates verified macros from the food database for your review.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/50 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                Edit before adding →
              </div>
            </div>

            {/* Card 3 */}
            <div className="fit-card p-6 rounded-2xl bg-white/60 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center mb-4">
                  <HeartPulse className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  “I’m Craving…” Mode
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Got cravings for chocolate, burgers, or ice cream? Get an instant 5-point analysis: fit assessment, portion guidance, healthy smart swaps, and rest-of-day balance.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/50 text-xs font-semibold text-rose-600 dark:text-rose-400">
                Satisfy without guilt →
              </div>
            </div>

            {/* Card 4 */}
            <div className="fit-card p-6 rounded-2xl bg-white/60 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4">
                  <Utensils className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  Diet Plan & Smart Food Swapping
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Personalized 5-meal daily plans tailored to your budget and cuisine. Don’t like an item? Click <em>“Replace Food”</em> to swap it with macro-matched alternatives.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/50 text-xs font-semibold text-amber-600 dark:text-amber-400">
                1-click macro replacement →
              </div>
            </div>

            {/* Card 5 */}
            <div className="fit-card p-6 rounded-2xl bg-white/60 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center mb-4">
                  <Dumbbell className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  Workout Split & Consistency Streak
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Custom training splits for Gym, Home, or Outdoor athletics. Mark off completed exercises, track personal sets and reps, and maintain your streak.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/50 text-xs font-semibold text-blue-600 dark:text-blue-400">
                Periodized routines →
              </div>
            </div>

            {/* Card 6 */}
            <div className="fit-card p-6 rounded-2xl bg-white/60 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-4">
                  <Globe2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  Tomorrow Event Planner
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Planning a party, buffet, or dinner out tomorrow? The AI creates a pre-event high-protein strategy so you enjoy your celebration without extreme fasting.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/50 text-xs font-semibold text-purple-600 dark:text-purple-400">
                Stress-free social eating →
              </div>
            </div>
          </div>
        </section>

        {/* Demo Callout Banner */}
        <section className="py-12 bg-emerald-500/5 dark:bg-emerald-500/10 border-y border-emerald-500/20 px-4">
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Evaluation & Demonstration Ready
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
                Evaluate FitWise AI in 1-Click
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-xl">
                The database is already seeded with 65+ verified foods, an active workout split, today's meals, and 14 days of historical progress charts.
              </p>
            </div>
            <button
              onClick={onDemo}
              className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-lg shadow-emerald-500/20 whitespace-nowrap transition-all"
            >
              Launch Live Demo Account →
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
        <p>FitWise AI — Advanced AI Fitness & Nutrition Web Application.</p>
        <p className="mt-1">“Before you eat it, ask your AI.”</p>
      </footer>
    </div>
  );
};
