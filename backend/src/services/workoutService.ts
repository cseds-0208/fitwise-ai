import { prisma } from '../prisma/client';

export interface ExerciseTemplate {
  name: string;
  muscleGroup: string;
  sets: number;
  reps: string;
  restSec: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  notes?: string;
}

export async function generateWorkoutPlanForUser(userId: string) {
  const profile = await prisma.userProfile.findUnique({ where: { userId } });

  if (!profile) {
    throw new Error('User profile not found.');
  }

  const daysCount = profile.workoutDaysPerWeek || 4;
  const location = profile.workoutLocation || 'gym';
  const goal = profile.fitnessGoal || 'muscle_gain';
  const experience = profile.fitnessExperience || 'intermediate';

  // Deactivate existing workout plans
  await prisma.workoutPlan.updateMany({
    where: { userId },
    data: { isActive: false },
  });

  const splitTitle =
    location === 'home'
      ? `${daysCount}-Day Home Calisthenics & Bodyweight Split`
      : location === 'outdoor'
      ? `${daysCount}-Day Outdoor Functional Athletics Split`
      : daysCount <= 3
      ? '3-Day Full Body Power & Hypertrophy Split'
      : daysCount === 4
      ? '4-Day Upper / Lower Periodized Split'
      : '5-Day Push / Pull / Legs Hypertrophy Split';

  const workoutPlan = await prisma.workoutPlan.create({
    data: {
      userId,
      title: splitTitle,
      goal,
      daysPerWeek: daysCount,
      location,
      isActive: true,
    },
  });

  // Create Days and Exercises
  const routineDays = getSplitTemplates(location, daysCount, goal, experience);

  for (let i = 0; i < routineDays.length; i++) {
    const dayData = routineDays[i];
    const workoutDay = await prisma.workoutDay.create({
      data: {
        workoutPlanId: workoutPlan.id,
        dayNumber: i + 1,
        dayName: dayData.dayName,
        targetMuscles: dayData.targetMuscles,
        isRestDay: dayData.isRestDay,
      },
    });

    if (!dayData.isRestDay && dayData.exercises.length > 0) {
      const exerciseRecords = dayData.exercises.map((ex, index) => ({
        workoutDayId: workoutDay.id,
        name: ex.name,
        muscleGroup: ex.muscleGroup,
        sets: ex.sets,
        reps: ex.reps,
        restSec: ex.restSec,
        difficulty: ex.difficulty,
        notes: (ex as any).notes || null,
        orderIndex: index + 1,
      }));

      await prisma.workoutExercise.createMany({
        data: exerciseRecords,
      });
    }
  }

  return getActiveWorkoutPlan(userId);
}

export async function getActiveWorkoutPlan(userId: string) {
  return prisma.workoutPlan.findFirst({
    where: { userId, isActive: true },
    include: {
      days: {
        include: {
          exercises: {
            orderBy: { orderIndex: 'asc' },
          },
        },
      },
    },
  });
}

export async function logWorkoutSession(
  userId: string,
  data: {
    dayName: string;
    durationMin: number;
    completedExercises: string[];
    notes?: string;
  }
) {
  const todayStr = new Date().toISOString().split('T')[0];

  const session = await prisma.workoutSession.create({
    data: {
      userId,
      date: todayStr,
      dayName: data.dayName,
      durationMin: data.durationMin,
      completedExercises: JSON.stringify(data.completedExercises),
      completed: true,
      notes: data.notes,
    },
  });

  return session;
}

export async function getWorkoutStats(userId: string) {
  const sessions = await prisma.workoutSession.findMany({
    where: { userId, completed: true },
    orderBy: { date: 'desc' },
  });

  const totalCompleted = sessions.length;

  // Calculate streak
  let currentStreak = 0;
  const uniqueDates = Array.from(new Set(sessions.map((s) => s.date))).sort().reverse();
  const todayStr = new Date().toISOString().split('T')[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  if (uniqueDates.includes(todayStr) || uniqueDates.includes(yesterdayStr)) {
    let checkDate = new Date(uniqueDates[0]);
    currentStreak = 1;
    for (let i = 1; i < uniqueDates.length; i++) {
      const prevDate = new Date(uniqueDates[i]);
      const diffDays = Math.round((checkDate.getTime() - prevDate.getTime()) / (1000 * 3600 * 24));
      if (diffDays <= 2) {
        // Allows 1 rest day without breaking streak!
        currentStreak++;
        checkDate = prevDate;
      } else {
        break;
      }
    }
  }

  return {
    totalCompleted,
    currentStreak,
    recentSessions: sessions.slice(0, 10),
  };
}

function getSplitTemplates(location: string, days: number, goal: string, experience: string) {
  const repRange = goal === 'fat_loss' ? '12-15' : '8-10';
  const restTime = goal === 'fat_loss' ? 45 : 75;

  if (location === 'home') {
    return [
      {
        dayName: 'Day 1: Bodyweight Upper Push & Core',
        targetMuscles: 'Chest, Shoulders, Triceps, Abs',
        isRestDay: false,
        exercises: [
          { name: 'Standard Push-ups', muscleGroup: 'Chest', sets: 4, reps: '15-20', restSec: 60, difficulty: 'Beginner' as const, notes: 'Keep body in a tight plank' },
          { name: 'Pike Push-ups', muscleGroup: 'Shoulders', sets: 3, reps: '10-12', restSec: 60, difficulty: 'Intermediate' as const },
          { name: 'Diamond Push-ups', muscleGroup: 'Triceps', sets: 3, reps: '12-15', restSec: 60, difficulty: 'Intermediate' as const },
          { name: 'Hollow Body Hold / Plank', muscleGroup: 'Core', sets: 3, reps: '45-60s', restSec: 45, difficulty: 'Beginner' as const },
        ],
      },
      {
        dayName: 'Day 2: Bodyweight Lower Body & Plyometrics',
        targetMuscles: 'Quadriceps, Glutes, Hamstrings, Calves',
        isRestDay: false,
        exercises: [
          { name: 'Bodyweight Squats (Tempo 3s down)', muscleGroup: 'Quadriceps', sets: 4, reps: '20-25', restSec: 60, difficulty: 'Beginner' as const },
          { name: 'Walking Lunges', muscleGroup: 'Glutes/Quads', sets: 3, reps: '15 each leg', restSec: 60, difficulty: 'Beginner' as const },
          { name: 'Single-Leg Glute Bridges', muscleGroup: 'Glutes/Hamstrings', sets: 3, reps: '15 each', restSec: 45, difficulty: 'Beginner' as const },
          { name: 'Calf Raises on Step', muscleGroup: 'Calves', sets: 4, reps: '25', restSec: 30, difficulty: 'Beginner' as const },
        ],
      },
      {
        dayName: 'Day 3: Active Rest & Flexibility',
        targetMuscles: 'Full Body Mobility',
        isRestDay: true,
        exercises: [],
      },
      {
        dayName: 'Day 4: Full Body Conditioning & HIIT',
        targetMuscles: 'Cardio & Full Body',
        isRestDay: false,
        exercises: [
          { name: 'Burpees', muscleGroup: 'Full Body', sets: 4, reps: '12', restSec: 60, difficulty: 'Intermediate' as const },
          { name: 'Mountain Climbers', muscleGroup: 'Core/Cardio', sets: 3, reps: '40s', restSec: 45, difficulty: 'Beginner' as const },
          { name: 'Jump Squats', muscleGroup: 'Lower Body', sets: 3, reps: '15', restSec: 60, difficulty: 'Intermediate' as const },
          { name: 'Bicycle Crunches', muscleGroup: 'Abs', sets: 3, reps: '20 each', restSec: 45, difficulty: 'Beginner' as const },
        ],
      },
    ];
  }

  // Gym Templates (4-day default)
  return [
    {
      dayName: 'Day 1: Chest, Shoulders & Triceps (Push Focus)',
      targetMuscles: 'Pectorals, Anterior Deltoids, Triceps',
      isRestDay: false,
      exercises: [
        { name: 'Barbell Flat Bench Press', muscleGroup: 'Chest', sets: 4, reps: repRange, restSec: restTime, difficulty: 'Intermediate' as const, notes: 'Touch mid-chest, drive through heels' },
        { name: 'Incline Dumbbell Press', muscleGroup: 'Upper Chest', sets: 3, reps: '10-12', restSec: restTime, difficulty: 'Intermediate' as const },
        { name: 'Overhead Dumbbell Shoulder Press', muscleGroup: 'Deltoids', sets: 3, reps: '10-12', restSec: 60, difficulty: 'Intermediate' as const },
        { name: 'Cable Lateral Raises', muscleGroup: 'Side Delts', sets: 4, reps: '12-15', restSec: 45, difficulty: 'Beginner' as const },
        { name: 'Tricep Rope Pushdown', muscleGroup: 'Triceps', sets: 3, reps: '12-15', restSec: 45, difficulty: 'Beginner' as const },
      ],
    },
    {
      dayName: 'Day 2: Back, Rear Delts & Biceps (Pull Focus)',
      targetMuscles: 'Latissimus Dorsi, Trapezius, Biceps',
      isRestDay: false,
      exercises: [
        { name: 'Lat Pulldown / Weighted Pull-ups', muscleGroup: 'Lats', sets: 4, reps: repRange, restSec: restTime, difficulty: 'Intermediate' as const },
        { name: 'Seated Cable Row', muscleGroup: 'Mid Back', sets: 3, reps: '10-12', restSec: restTime, difficulty: 'Beginner' as const },
        { name: 'Dumbbell Hammer Curls', muscleGroup: 'Biceps/Brachialis', sets: 3, reps: '10-12', restSec: 60, difficulty: 'Beginner' as const },
        { name: 'Face Pulls with Cable', muscleGroup: 'Rear Delts', sets: 4, reps: '15', restSec: 45, difficulty: 'Beginner' as const },
      ],
    },
    {
      dayName: 'Day 3: Quads, Hamstrings & Core (Leg Day)',
      targetMuscles: 'Quadriceps, Hamstrings, Glutes, Abs',
      isRestDay: false,
      exercises: [
        { name: 'Barbell Back Squat', muscleGroup: 'Quadriceps', sets: 4, reps: '8-10', restSec: 90, difficulty: 'Advanced' as const },
        { name: 'Romanian Deadlift (RDL)', muscleGroup: 'Hamstrings', sets: 3, reps: '10', restSec: 90, difficulty: 'Intermediate' as const },
        { name: 'Leg Press', muscleGroup: 'Quads/Glutes', sets: 3, reps: '12', restSec: 60, difficulty: 'Beginner' as const },
        { name: 'Hanging Leg Raises', muscleGroup: 'Core', sets: 3, reps: '15', restSec: 45, difficulty: 'Intermediate' as const },
      ],
    },
    {
      dayName: 'Day 4: Full Body Arms & Core Conditioning',
      targetMuscles: 'Arms, Abs, Full Body Pump',
      isRestDay: false,
      exercises: [
        { name: 'Dips / Assisted Dips', muscleGroup: 'Chest/Triceps', sets: 3, reps: '10-12', restSec: 60, difficulty: 'Intermediate' as const },
        { name: 'Incline Dumbbell Bicep Curls', muscleGroup: 'Biceps', sets: 3, reps: '12', restSec: 45, difficulty: 'Beginner' as const },
        { name: 'Overhead Tricep Cable Extension', muscleGroup: 'Triceps', sets: 3, reps: '12-15', restSec: 45, difficulty: 'Beginner' as const },
        { name: 'Ab Rollouts or Cable Crunches', muscleGroup: 'Core', sets: 3, reps: '12', restSec: 45, difficulty: 'Beginner' as const },
      ],
    },
  ];
}
