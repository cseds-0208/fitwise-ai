import React, { useState, useEffect } from 'react';
import { api, setAuthToken, removeAuthToken } from './services/api';
import { ThemeProvider } from './context/ThemeContext';
import {
  User,
  UserProfile,
  NutritionTarget,
  DailyNutritionSummary,
  MealCategoryData,
  WorkoutPlan,
  WorkoutStats,
} from './types';

// Components
import { Navbar } from './components/Navbar';
import { MedicalDisclaimerBanner } from './components/MedicalDisclaimerBanner';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { OnboardingWizard } from './components/OnboardingWizard';
import { Dashboard } from './components/Dashboard';
import { FoodGuardianPage } from './components/FoodGuardianPage';
import { FoodLoggerPage } from './components/FoodLoggerPage';
import { NutritionPage } from './components/NutritionPage';
import { DietPlanPage } from './components/DietPlanPage';
import { WorkoutPage } from './components/WorkoutPage';
import { AIChatPage } from './components/AIChatPage';
import { ProgressPage } from './components/ProgressPage';
import { ProfilePage } from './components/ProfilePage';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [target, setTarget] = useState<NutritionTarget | null>(null);
  const [loading, setLoading] = useState(true);

  // Navigation State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [navMeta, setNavMeta] = useState<any>(null);

  // Live Daily Nutrition Data
  const [nutritionSummary, setNutritionSummary] = useState<DailyNutritionSummary | null>(null);
  const [meals, setMeals] = useState<MealCategoryData[]>([]);

  // Active Workout Plan & Stats
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);
  const [workoutStats, setWorkoutStats] = useState<WorkoutStats | null>(null);

  // Initial Session Check
  useEffect(() => {
    async function loadSession() {
      try {
        const token = localStorage.getItem('fitwise_token');
        if (token) {
          const res = await api.auth.me();
          setUser(res.user);
          setProfile(res.profile);
          setTarget(res.target);

          if (res.profile?.isOnboarded) {
            await Promise.all([loadDailyNutrition(), loadWorkoutData()]);
          }
        }
      } catch (err) {
        console.warn('FitWise session expired or not found:', err);
        removeAuthToken();
        setUser(null);
        setProfile(null);
        setTarget(null);
      } finally {
        setLoading(false);
      }
    }
    loadSession();
  }, []);

  const loadDailyNutrition = async () => {
    try {
      const res = await api.nutrition.getDaily();
      setNutritionSummary(res.summary);
      setMeals(res.meals);
      if (res.target) {
        setTarget(res.target);
      }
    } catch (err) {
      console.error('Error fetching daily nutrition:', err);
    }
  };

  const loadWorkoutData = async () => {
    try {
      const res = await api.workouts.getActive();
      setWorkoutPlan(res.plan);
      setWorkoutStats(res.stats);
    } catch (err) {
      console.error('Error fetching workout routine:', err);
    }
  };

  const handleAuthSuccess = async (
    loggedUser: User,
    loggedProfile: UserProfile | null,
    loggedTarget: NutritionTarget | null
  ) => {
    setUser(loggedUser);
    setProfile(loggedProfile);
    setTarget(loggedTarget);
    setIsAuthModalOpen(false);

    if (loggedProfile?.isOnboarded) {
      await Promise.all([loadDailyNutrition(), loadWorkoutData()]);
      setActiveTab('dashboard');
    }
  };

  const handleDemoLogin = async () => {
    try {
      const res = await api.auth.demoLogin();
      setAuthToken(res.token);
      await handleAuthSuccess(res.user, res.profile, res.target);
    } catch (err: any) {
      alert('Demo login failed: ' + err.message);
    }
  };

  const handleOnboardingComplete = async (
    updatedProfile: UserProfile,
    updatedTarget: NutritionTarget
  ) => {
    setProfile(updatedProfile);
    setTarget(updatedTarget);
    await Promise.all([loadDailyNutrition(), loadWorkoutData()]);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    removeAuthToken();
    setUser(null);
    setProfile(null);
    setTarget(null);
    setNutritionSummary(null);
    setMeals([]);
    setActiveTab('dashboard');
  };

  const navigateTo = (tab: string, meta?: any) => {
    setActiveTab(tab);
    setNavMeta(meta);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0b0f19] text-slate-800 dark:text-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-emerald-500/20 animate-pulse">
            FW
          </div>
          <div className="text-xs font-bold tracking-widest text-emerald-600 dark:text-emerald-400">
            CONNECTING TO FITWISE AI...
          </div>
        </div>
      </div>
    );
  }

  // 1. Not Authenticated -> Landing Page
  if (!user) {
    return (
      <ThemeProvider>
        <LandingPage
          onStart={() => setIsAuthModalOpen(true)}
          onDemo={handleDemoLogin}
        />
        <AuthModal
          isOpen={isAuthModalOpen}
          onSuccess={handleAuthSuccess}
          onClose={() => setIsAuthModalOpen(false)}
        />
      </ThemeProvider>
    );
  }

  // 2. Authenticated but Not Onboarded -> Multi-Step Onboarding Wizard
  if (!profile || !profile.isOnboarded) {
    return (
      <ThemeProvider>
        <OnboardingWizard
          userName={user.name}
          onComplete={handleOnboardingComplete}
        />
      </ThemeProvider>
    );
  }

  // 3. Authenticated & Onboarded -> Full FitWise AI Application
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 flex flex-col selection:bg-emerald-500 selection:text-white">
        <MedicalDisclaimerBanner />

        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          user={user}
          streakCount={workoutStats?.currentStreak || 0}
          onLogout={handleLogout}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
          {activeTab === 'dashboard' && (
            <Dashboard
              user={user}
              profile={profile}
              target={target}
              nutritionSummary={nutritionSummary}
              meals={meals}
              workoutPlan={workoutPlan}
              onNavigate={navigateTo}
              onRefreshNutrition={loadDailyNutrition}
            />
          )}

          {activeTab === 'food-guardian' && (
            <FoodGuardianPage initialQuery={navMeta?.query || ''} />
          )}

          {activeTab === 'food-logger' && (
            <FoodLoggerPage
              initialMeal={navMeta?.defaultMeal || 'breakfast'}
              meals={meals}
              onLogged={loadDailyNutrition}
            />
          )}

          {activeTab === 'nutrition' && (
            <NutritionPage
              target={target}
              summary={nutritionSummary}
              profile={profile}
              onRefresh={loadDailyNutrition}
            />
          )}

          {activeTab === 'diet-plan' && <DietPlanPage />}

          {activeTab === 'workout' && (
            <WorkoutPage onStreakUpdated={loadWorkoutData} />
          )}

          {activeTab === 'progress' && (
            <ProgressPage profile={profile} target={target} />
          )}

          {activeTab === 'ai-coach' && (
            <AIChatPage user={user} profile={profile} target={target} />
          )}

          {activeTab === 'profile' && (
            <ProfilePage
              user={user}
              profile={profile}
              target={target}
              onProfileUpdated={(upProfile, upTarget) => {
                setProfile(upProfile);
                setTarget(upTarget);
                loadDailyNutrition();
              }}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>
    </ThemeProvider>
  );
}

export default App;
