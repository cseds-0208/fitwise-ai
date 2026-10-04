import React, { useState } from 'react';
import {
  User as UserIcon,
  Settings,
  Save,
  Moon,
  Sun,
  LogOut,
  AlertCircle,
  CheckCircle2,
  HeartPulse,
} from 'lucide-react';
import { api } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { User, UserProfile, NutritionTarget } from '../types';

interface ProfilePageProps {
  user: User;
  profile: UserProfile | null;
  target: NutritionTarget | null;
  onProfileUpdated: (profile: UserProfile, target: NutritionTarget) => void;
  onLogout: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  user,
  profile,
  target,
  onProfileUpdated,
  onLogout,
}) => {
  const { theme, toggleTheme } = useTheme();

  const [formData, setFormData] = useState({
    age: profile?.age || 25,
    heightCm: profile?.heightCm || 175,
    weightKg: profile?.weightKg || 70,
    gender: profile?.gender || 'male',
    activityLevel: profile?.activityLevel || 'moderately_active',
    fitnessExperience: profile?.fitnessExperience || 'intermediate',
    fitnessGoal: profile?.fitnessGoal || 'muscle_gain',
    dietaryPreference: profile?.dietaryPreference || 'non_vegetarian',
    allergies: profile?.allergies || 'none',
    preferredCuisine: profile?.preferredCuisine || 'mediterranean',
    foodBudget: profile?.foodBudget || 'medium',
    workoutDaysPerWeek: profile?.workoutDaysPerWeek || 4,
    workoutDurationMin: profile?.workoutDurationMin || 45,
    workoutLocation: profile?.workoutLocation || 'gym',
  });

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const update = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    try {
      const res = await api.profile.updateProfile(formData);
      onProfileUpdated(res.profile, res.target);
      setSuccessMsg('Profile updated! Your nutrition targets have been recalculated.');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Error updating profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider mb-1">
            <Settings className="w-3.5 h-3.5" />
            <span>Profile & Biometrics</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Settings & Personal Information
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Updating your biometrics will automatically recalculate your scientific daily calorie and protein targets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold shadow-sm"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-bold hover:bg-red-500/20 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Account Info */}
        <div className="fit-card p-6 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-emerald-500" />
            <span>Account Details</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-xs text-slate-400">Full Name</span>
              <div className="font-bold text-slate-900 dark:text-white">{user.name}</div>
            </div>
            <div>
              <span className="text-xs text-slate-400">Email Address</span>
              <div className="font-bold text-slate-900 dark:text-white">{user.email}</div>
            </div>
          </div>
        </div>

        {/* Biometrics */}
        <div className="fit-card p-6 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <HeartPulse className="w-4 h-4 text-emerald-500" />
            <span>Biometrics & Body Composition</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Age (years)
              </label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => update('age', Number(e.target.value))}
                className="w-full px-4 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Height (cm)
              </label>
              <input
                type="number"
                value={formData.heightCm}
                onChange={(e) => update('heightCm', Number(e.target.value))}
                className="w-full px-4 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.weightKg}
                onChange={(e) => update('weightKg', Number(e.target.value))}
                className="w-full px-4 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Goals & Diet */}
        <div className="fit-card p-6 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Fitness Goals & Dietary Preferences</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Fitness Goal
              </label>
              <select
                value={formData.fitnessGoal}
                onChange={(e) => update('fitnessGoal', e.target.value)}
                className="w-full px-4 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value="fat_loss">Fat Loss</option>
                <option value="muscle_gain">Muscle Gain</option>
                <option value="weight_gain">Weight Gain</option>
                <option value="maintenance">Maintenance</option>
                <option value="general_fitness">General Fitness</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Activity Level
              </label>
              <select
                value={formData.activityLevel}
                onChange={(e) => update('activityLevel', e.target.value)}
                className="w-full px-4 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value="sedentary">Sedentary (Desk job)</option>
                <option value="lightly_active">Lightly Active (1-3 days)</option>
                <option value="moderately_active">Moderately Active (3-5 days)</option>
                <option value="very_active">Very Active (6-7 days)</option>
                <option value="extra_active">Extra Active (2x daily)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Dietary Preference
              </label>
              <select
                value={formData.dietaryPreference}
                onChange={(e) => update('dietaryPreference', e.target.value)}
                className="w-full px-4 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value="non_vegetarian">Non-Vegetarian</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="other">Pescatarian / Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Preferred Cuisine
              </label>
              <select
                value={formData.preferredCuisine}
                onChange={(e) => update('preferredCuisine', e.target.value)}
                className="w-full px-4 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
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

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Allergies & Intolerances
              </label>
              <input
                type="text"
                value={formData.allergies}
                onChange={(e) => update('allergies', e.target.value)}
                placeholder="e.g. dairy, nuts, gluten, or none"
                className="w-full px-4 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Workout Preferences */}
        <div className="fit-card p-6 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Workout Preferences</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Location
              </label>
              <select
                value={formData.workoutLocation}
                onChange={(e) => update('workoutLocation', e.target.value)}
                className="w-full px-4 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value="gym">Gym (Barbells & Machines)</option>
                <option value="home">Home (Bodyweight & Calisthenics)</option>
                <option value="outdoor">Outdoor (Athletics & HIIT)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Days Available per Week
              </label>
              <select
                value={formData.workoutDaysPerWeek}
                onChange={(e) => update('workoutDaysPerWeek', Number(e.target.value))}
                className="w-full px-4 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value={3}>3 Days / Week</option>
                <option value={4}>4 Days / Week</option>
                <option value={5}>5 Days / Week</option>
                <option value={6}>6 Days / Week</option>
              </select>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 hover:opacity-95 transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Updating & Recalculating...' : 'Save & Recalculate Nutrition'}</span>
          </button>
        </div>
      </form>

      {/* Safety Notice */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300 flex items-start gap-2">
        <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <span>
          <strong>Medical Notice:</strong> Nutrition and calorie estimates are approximate and for general fitness purposes only. FitWise AI does not provide medical diagnosis or treatment.
        </span>
      </div>
    </div>
  );
};
