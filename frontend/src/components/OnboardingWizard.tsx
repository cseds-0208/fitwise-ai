import React, { useState } from 'react';
import {
  User,
  Activity,
  Target,
  Utensils,
  Dumbbell,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { api } from '../services/api';
import { UserProfile, NutritionTarget, DietPlan, WorkoutPlan } from '../types';

interface OnboardingWizardProps {
  userName: string;
  onComplete: (profile: UserProfile, target: NutritionTarget, dietPlan: DietPlan, workoutPlan: WorkoutPlan) => void;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ userName, onComplete }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: userName || '',
    age: 25,
    heightCm: 175,
    weightKg: 70,
    gender: 'male',
    activityLevel: 'moderately_active',
    fitnessExperience: 'intermediate',
    fitnessGoal: 'muscle_gain',
    dietaryPreference: 'non_vegetarian',
    allergies: 'none',
    preferredCuisine: 'mediterranean',
    foodBudget: 'medium',
    workoutDaysPerWeek: 4,
    workoutDurationMin: 45,
    workoutLocation: 'gym',
  });

  const update = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleFinish = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.profile.submitOnboarding(formData);
      onComplete(res.profile, res.target, res.dietPlan, res.workoutPlan);
    } catch (err: any) {
      setError(err.message || 'Failed to submit onboarding profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-10 overflow-hidden">
        {/* Progress Bar & Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            <span>Step {step} of 4</span>
            <span>
              {step === 1 && 'Biometrics'}
              {step === 2 && 'Goals & Activity'}
              {step === 3 && 'Diet & Cuisine'}
              {step === 4 && 'Workout Preferences'}
            </span>
          </div>
          <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-300"
              style={{ width: `${(step / 4) * 100}%` }}
            ></div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs">
            {error}
          </div>
        )}

        {/* STEP 1: Biometrics */}
        {step === 1 && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">Let’s get your measurements</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Used to calculate your Basal Metabolic Rate (BMR) with the scientific Mifflin-St Jeor formula.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => update('name', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Age (years)
                </label>
                <input
                  type="number"
                  min={12}
                  max={100}
                  value={formData.age}
                  onChange={(e) => update('age', Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Height (cm)
                </label>
                <input
                  type="number"
                  min={100}
                  max={250}
                  value={formData.heightCm}
                  onChange={(e) => update('heightCm', Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={30}
                  max={300}
                  value={formData.weightKg}
                  onChange={(e) => update('weightKg', Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Biological Gender (for BMR formula)
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { key: 'male', label: 'Male' },
                  { key: 'female', label: 'Female' },
                  { key: 'other', label: 'Other' },
                ].map((g) => (
                  <button
                    key={g.key}
                    type="button"
                    onClick={() => update('gender', g.key)}
                    className={`py-2.5 px-4 rounded-xl text-sm font-bold border transition-all ${
                      formData.gender === g.key
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Goals & Activity */}
        {step === 2 && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">Your Primary Fitness Goal</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                FitWise AI tunes your calorie surplus or deficit and protein intake based on this target.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { key: 'fat_loss', label: 'Fat Loss', desc: 'Burn body fat while preserving lean muscle' },
                { key: 'muscle_gain', label: 'Muscle Gain', desc: 'Build lean mass with a clean surplus' },
                { key: 'weight_gain', label: 'Weight Gain', desc: 'Increase overall weight and strength' },
                { key: 'maintenance', label: 'Maintenance', desc: 'Keep current weight and optimize energy' },
                { key: 'general_fitness', label: 'General Fitness', desc: 'Improve cardiovascular health and stamina' },
              ].map((g) => (
                <div
                  key={g.key}
                  onClick={() => update('fitnessGoal', g.key)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    formData.fitnessGoal === g.key
                      ? 'border-emerald-500 bg-emerald-500/10 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{g.label}</span>
                    {formData.fitnessGoal === g.key && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{g.desc}</p>
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Daily Activity Level (TDEE Factor)
              </label>
              <select
                value={formData.activityLevel}
                onChange={(e) => update('activityLevel', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
              >
                <option value="sedentary">Sedentary (Desk job, little or no exercise)</option>
                <option value="lightly_active">Lightly Active (1-3 days exercise/week)</option>
                <option value="moderately_active">Moderately Active (3-5 days exercise/week)</option>
                <option value="very_active">Very Active (6-7 days intense exercise/week)</option>
                <option value="extra_active">Extra Active (Athlete, physical labor job)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Fitness Experience
              </label>
              <div className="grid grid-cols-3 gap-3">
                {['beginner', 'intermediate', 'advanced'].map((exp) => (
                  <button
                    key={exp}
                    type="button"
                    onClick={() => update('fitnessExperience', exp)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border capitalize transition-all ${
                      formData.fitnessExperience === exp
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {exp}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Diet & Cuisine */}
        {step === 3 && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">Nutrition Preferences</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                We craft your daily 5 meals around your diet, allergies, cuisine, and budget.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Dietary Preference
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { key: 'non_vegetarian', label: 'Non-Veg' },
                  { key: 'vegetarian', label: 'Vegetarian' },
                  { key: 'vegan', label: 'Vegan' },
                  { key: 'other', label: 'Pescatarian / Other' },
                ].map((d) => (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => update('dietaryPreference', d.key)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                      formData.dietaryPreference === d.key
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Food Allergies & Intolerances
                </label>
                <input
                  type="text"
                  value={formData.allergies}
                  onChange={(e) => update('allergies', e.target.value)}
                  placeholder="e.g. dairy, nuts, gluten, or none"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Preferred Cuisine
                </label>
                <select
                  value={formData.preferredCuisine}
                  onChange={(e) => update('preferredCuisine', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                >
                  <option value="mediterranean">Mediterranean</option>
                  <option value="indian">Indian</option>
                  <option value="american">American</option>
                  <option value="asian">East Asian</option>
                  <option value="mexican">Mexican</option>
                  <option value="italian">Italian</option>
                  <option value="global">Global Staples</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Approximate Daily Food Budget
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { key: 'low', label: 'Budget-Friendly ($)' },
                  { key: 'medium', label: 'Moderate ($$)' },
                  { key: 'high', label: 'Flexible ($$$)' },
                ].map((b) => (
                  <button
                    key={b.key}
                    type="button"
                    onClick={() => update('foodBudget', b.key)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                      formData.foodBudget === b.key
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Workout Preferences */}
        {step === 4 && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">Workout Availability</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                We design an executable split matched to your schedule and preferred location.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Preferred Workout Location
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { key: 'gym', label: 'Gym (Barbells & Machines)' },
                  { key: 'home', label: 'Home (Calisthenics & Bodyweight)' },
                  { key: 'outdoor', label: 'Outdoor (Athletics & HIIT)' },
                ].map((loc) => (
                  <button
                    key={loc.key}
                    type="button"
                    onClick={() => update('workoutLocation', loc.key)}
                    className={`p-3 rounded-xl text-xs font-bold border text-center transition-all ${
                      formData.workoutLocation === loc.key
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {loc.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Days per Week
                </label>
                <select
                  value={formData.workoutDaysPerWeek}
                  onChange={(e) => update('workoutDaysPerWeek', Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                >
                  <option value={3}>3 Days (Full Body Split)</option>
                  <option value={4}>4 Days (Upper / Lower Split)</option>
                  <option value={5}>5 Days (Push / Pull / Legs + Upper / Lower)</option>
                  <option value={6}>6 Days (PPL x 2 Hypertrophy)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Session Duration
                </label>
                <select
                  value={formData.workoutDurationMin}
                  onChange={(e) => update('workoutDurationMin', Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                >
                  <option value={30}>30 Minutes (Express HIIT / Circuit)</option>
                  <option value={45}>45 Minutes (Optimal Hypertrophy)</option>
                  <option value={60}>60 Minutes (Complete Strength & Core)</option>
                </select>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                FitWise AI will immediately calculate your personalized daily calorie, protein, carbohydrate, fat, and hydration targets, construct a 5-meal daily diet plan, and generate your custom workout routine upon submission!
              </span>
            </div>
          </div>
        )}

        {/* Wizard Navigation Footer */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          ) : (
            <div></div>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-500/20 hover:opacity-95 transition-all"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={handleFinish}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-emerald-500/25 hover:scale-[1.02] transition-all disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'Generating Your Plan...' : 'Generate My FitWise Plan'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
