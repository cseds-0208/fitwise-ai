import React, { useState, useEffect } from 'react';
import {
  Dumbbell,
  Flame,
  CheckCircle2,
  Clock,
  RefreshCw,
  Sparkles,
  Trophy,
  Play,
  RotateCcw,
  Check,
  AlertCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../services/api';
import { WorkoutPlan, WorkoutStats, WorkoutExercise } from '../types';

interface WorkoutPageProps {
  onStreakUpdated?: () => void;
}

export const WorkoutPage: React.FC<WorkoutPageProps> = ({ onStreakUpdated }) => {
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);
  const [stats, setStats] = useState<WorkoutStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  // Exercise completion state for today's session
  const [checkedExercises, setCheckedExercises] = useState<Record<string, boolean>>({});
  const [sessionNotes, setSessionNotes] = useState('');
  const [completingSession, setCompletingSession] = useState(false);
  const [sessionCompletedToday, setSessionCompletedToday] = useState(false);

  // Rest Timer State
  const [restTimerSec, setRestTimerSec] = useState<number | null>(null);
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => {
    loadWorkoutData();
  }, []);

  useEffect(() => {
    let interval: any = null;
    if (timerActive && restTimerSec !== null && restTimerSec > 0) {
      interval = setInterval(() => {
        setRestTimerSec((prev) => (prev !== null && prev > 1 ? prev - 1 : 0));
      }, 1000);
    } else if (restTimerSec === 0) {
      setTimerActive(false);
    }
    return () => clearInterval(interval);
  }, [timerActive, restTimerSec]);

  const loadWorkoutData = async () => {
    setLoading(true);
    try {
      const res = await api.workouts.getActive();
      setWorkoutPlan(res.plan);
      setStats(res.stats);
    } catch (err) {
      console.error('Failed to load workout data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async () => {
    if (!confirm('Regenerate your workout split according to your current location and availability?')) return;
    setRegenerating(true);
    try {
      const res = await api.workouts.regenerate();
      setWorkoutPlan(res.plan);
      setCheckedExercises({});
      setSelectedDayIndex(0);
    } catch (err: any) {
      alert(err.message || 'Error regenerating workout split.');
    } finally {
      setRegenerating(false);
    }
  };

  const toggleExerciseCheck = (exerciseName: string) => {
    setCheckedExercises((prev) => ({
      ...prev,
      [exerciseName]: !prev[exerciseName],
    }));
  };

  const startRestTimer = (seconds: number) => {
    setRestTimerSec(seconds);
    setTimerActive(true);
  };

  const handleCompleteSession = async () => {
    if (!workoutPlan || !currentDay) return;
    const completedList = Object.keys(checkedExercises).filter((k) => checkedExercises[k]);
    if (completedList.length === 0) {
      alert('Please check off at least one completed exercise before logging your session!');
      return;
    }

    setCompletingSession(true);
    try {
      const res = await api.workouts.logSession({
        dayName: currentDay.dayName,
        durationMin: 45,
        completedExercises: completedList,
        notes: sessionNotes.trim() || undefined,
      });

      setStats(res.stats);
      setSessionCompletedToday(true);

      // Launch Confetti Celebration!
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {
        // Confetti fallback
      }

      if (onStreakUpdated) {
        onStreakUpdated();
      }
    } catch (err: any) {
      alert(err.message || 'Error recording workout session.');
    } finally {
      setCompletingSession(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-sm text-slate-400">
        <Dumbbell className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-2" />
        <span>Loading your personalized workout split...</span>
      </div>
    );
  }

  const days = workoutPlan?.days || [];
  const currentDay = days[selectedDayIndex] || days[0];

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Dumbbell className="w-3.5 h-3.5" />
            <span>Interactive Workout Split & Tracking</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {workoutPlan?.title || 'Workout Split'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Location: <strong className="capitalize">{workoutPlan?.location}</strong> • Schedule: <strong>{workoutPlan?.daysPerWeek} Days/Week</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={handleRegenerate}
          disabled={regenerating}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-bold shadow-sm hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 text-blue-500 ${regenerating ? 'animate-spin' : ''}`} />
          <span>{regenerating ? 'Regenerating...' : 'Regenerate Split'}</span>
        </button>
      </div>

      {/* Streak & Achievement Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-emerald-500/10 border border-orange-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/30">
            <Flame className="w-7 h-7 fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                {stats?.currentStreak || 0} Days
              </span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400">
                ACTIVE STREAK
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Total Workouts Completed: <strong>{stats?.totalCompleted || 0} sessions</strong>
            </p>
          </div>
        </div>

        {/* Floating Rest Timer Display if active */}
        {restTimerSec !== null && (
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md">
            <Clock className="w-5 h-5 text-blue-500" />
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400">Rest Timer</div>
              <div className="text-lg font-black font-mono text-blue-600 dark:text-blue-400">
                {restTimerSec}s
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setTimerActive(false);
                setRestTimerSec(null);
              }}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Day Selector Pills */}
      <div className="flex items-center overflow-x-auto gap-2 pb-2 scrollbar-none">
        {days.map((day, idx) => (
          <button
            key={day.id}
            type="button"
            onClick={() => setSelectedDayIndex(idx)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all border ${
              selectedDayIndex === idx
                ? 'border-blue-500 bg-blue-500/15 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-800/70 text-slate-600 dark:text-slate-400 hover:border-slate-300'
            }`}
          >
            <span>{day.dayName.split(':')[0]}</span>
            {day.isRestDay && <span className="ml-1.5 text-[10px] text-slate-400">(Rest)</span>}
          </button>
        ))}
      </div>

      {/* Current Workout Day Card */}
      {currentDay && (
        <div className="fit-card p-6 sm:p-8 rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Workout Routine
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
                {currentDay.dayName}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Targeted Muscle Groups: <strong>{currentDay.targetMuscles}</strong>
              </p>
            </div>

            {currentDay.isRestDay ? (
              <span className="px-3 py-1 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold">
                Active Rest & Recovery Day
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold">
                {currentDay.exercises?.length || 0} Exercises
              </span>
            )}
          </div>

          {currentDay.isRestDay ? (
            <div className="py-12 text-center text-slate-500 dark:text-slate-400 space-y-2">
              <Trophy className="w-10 h-10 text-amber-500 mx-auto opacity-70" />
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Time to Recover</h3>
              <p className="text-xs max-w-md mx-auto">
                Muscle hypertrophy occurs during rest and sleep. Go for a brisk 20-minute walk, drink plenty of water, and hit your protein target!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {currentDay.exercises?.map((exercise) => {
                const isDone = Boolean(checkedExercises[exercise.name]);
                return (
                  <div
                    key={exercise.id}
                    className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isDone
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-950 dark:text-emerald-100'
                        : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {/* Left: Checkbox + Name + Target Muscle */}
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleExerciseCheck(exercise.name)}
                        className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all ${
                          isDone
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-slate-300 dark:border-slate-600 hover:border-emerald-500'
                        }`}
                      >
                        {isDone && <Check className="w-4 h-4 stroke-[3]" />}
                      </button>

                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-bold text-sm ${
                              isDone ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {exercise.name}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            {exercise.difficulty}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Muscle: {exercise.muscleGroup} {exercise.notes ? `• ${exercise.notes}` : ''}
                        </p>
                      </div>
                    </div>

                    {/* Right: Sets x Reps + Rest Timer */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 pl-9 sm:pl-0">
                      <div className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                        {exercise.sets} Sets × {exercise.reps} Reps
                      </div>

                      <button
                        type="button"
                        onClick={() => startRestTimer(exercise.restSec)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-semibold border border-blue-500/20 transition-all"
                        title="Start Rest Timer"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{exercise.restSec}s Rest</span>
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Complete Workout Session Section */}
              <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
                {sessionCompletedToday ? (
                  <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-sm font-bold text-center flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span>Workout Session Completed & Logged! Great work today! 🎉</span>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <input
                      type="text"
                      value={sessionNotes}
                      onChange={(e) => setSessionNotes(e.target.value)}
                      placeholder="Optional workout notes (e.g. Hit PR on bench press, felt great energy)..."
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs w-full sm:w-auto"
                    />

                    <button
                      type="button"
                      disabled={completingSession}
                      onClick={handleCompleteSession}
                      className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-500/25 hover:opacity-95 transition-all disabled:opacity-50 whitespace-nowrap flex items-center justify-center gap-2"
                    >
                      <Trophy className="w-4 h-4 text-amber-300" />
                      <span>{completingSession ? 'Saving...' : 'Finish & Log Workout'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
