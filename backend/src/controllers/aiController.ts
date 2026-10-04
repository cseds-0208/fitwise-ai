import { Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';
import {
  parseNaturalLanguageFood,
  getFoodGuardianAdvice,
  analyzeCraving,
  generateTomorrowPlan,
  getFitnessCoachChatReply,
  UserContext,
} from '../services/aiService';

async function getUserContext(userId: string): Promise<UserContext> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true,
      nutritionTarget: true,
    },
  });

  const todayStr = new Date().toISOString().split('T')[0];
  const mealLogs = await prisma.mealLog.findMany({
    where: { userId, date: todayStr },
    include: { items: true },
  });

  let caloriesConsumed = 0;
  let proteinConsumed = 0;
  let carbsConsumed = 0;
  let fatConsumed = 0;

  for (const log of mealLogs) {
    for (const item of log.items) {
      caloriesConsumed += item.calories;
      proteinConsumed += item.protein;
      carbsConsumed += item.carbs;
      fatConsumed += item.fat;
    }
  }

  const calTarget = user?.nutritionTarget?.dailyCalories || 2200;
  const protTarget = user?.nutritionTarget?.dailyProteinGrams || 150;
  const carbsTarget = user?.nutritionTarget?.dailyCarbsGrams || 250;
  const fatTarget = user?.nutritionTarget?.dailyFatGrams || 70;

  return {
    name: user?.name || 'Friend',
    age: user?.profile?.age || 25,
    weightKg: user?.profile?.weightKg || 70,
    heightCm: user?.profile?.heightCm || 175,
    gender: user?.profile?.gender || 'male',
    fitnessGoal: user?.profile?.fitnessGoal || 'general_fitness',
    activityLevel: user?.profile?.activityLevel || 'moderately_active',
    dietaryPreference: user?.profile?.dietaryPreference || 'non_vegetarian',
    allergies: user?.profile?.allergies || 'none',
    preferredCuisine: user?.profile?.preferredCuisine || 'global',
    foodBudget: user?.profile?.foodBudget || 'medium',
    calorieTarget: calTarget,
    proteinTarget: protTarget,
    carbsTarget,
    fatTarget,
    caloriesConsumed: Math.round(caloriesConsumed),
    proteinConsumed: Math.round(proteinConsumed * 10) / 10,
    carbsConsumed: Math.round(carbsConsumed * 10) / 10,
    fatConsumed: Math.round(fatConsumed * 10) / 10,
    remainingCalories: Math.max(0, calTarget - Math.round(caloriesConsumed)),
    remainingProtein: Math.max(0, Math.round((protTarget - proteinConsumed) * 10) / 10),
  };
}

// 1. Natural Language Food Logging
export async function parseFoodText(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    const { text } = req.body;
    if (!text || typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ success: false, error: 'Input food description text is required.' });
      return;
    }

    const ctx = await getUserContext(userId);
    const parsedItems = await parseNaturalLanguageFood(text.trim(), ctx);

    res.json({
      success: true,
      originalText: text,
      items: parsedItems,
    });
  } catch (err: any) {
    console.error('Parse food text error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error analyzing food text.' });
  }
}

// 2. AI Food Guardian
export async function consultFoodGuardian(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    const { query } = req.body;
    if (!query || typeof query !== 'string' || !query.trim()) {
      res.status(400).json({ success: false, error: 'Query is required.' });
      return;
    }

    const ctx = await getUserContext(userId);
    const advice = await getFoodGuardianAdvice(query.trim(), ctx);

    // Save to conversation history
    let conversation = await prisma.aIConversation.findFirst({
      where: { userId, mode: 'food_guardian' },
    });

    if (!conversation) {
      conversation = await prisma.aIConversation.create({
        data: {
          userId,
          mode: 'food_guardian',
          title: 'Food Guardian Consultations',
        },
      });
    }

    await prisma.aIMessage.createMany({
      data: [
        {
          conversationId: conversation.id,
          role: 'user',
          content: query,
        },
        {
          conversationId: conversation.id,
          role: 'assistant',
          content: advice.advice,
          metadata: JSON.stringify(advice),
        },
      ],
    });

    res.json({
      success: true,
      query,
      advice,
      userContext: {
        calorieTarget: ctx.calorieTarget,
        proteinTarget: ctx.proteinTarget,
        caloriesConsumed: ctx.caloriesConsumed,
        proteinConsumed: ctx.proteinConsumed,
        remainingCalories: ctx.remainingCalories,
        remainingProtein: ctx.remainingProtein,
      },
    });
  } catch (err: any) {
    console.error('Food guardian error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error consulting Food Guardian.' });
  }
}

// 3. Food Craving Mode
export async function getCravingAdvice(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    const { craving } = req.body;
    if (!craving || typeof craving !== 'string' || !craving.trim()) {
      res.status(400).json({ success: false, error: 'Craving item is required.' });
      return;
    }

    const ctx = await getUserContext(userId);
    const analysis = await analyzeCraving(craving.trim(), ctx);

    res.json({ success: true, analysis });
  } catch (err: any) {
    console.error('Craving advice error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error analyzing craving.' });
  }
}

// 4. Tomorrow Planner
export async function planTomorrowEvent(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    const { eventDescription } = req.body;
    if (!eventDescription || typeof eventDescription !== 'string' || !eventDescription.trim()) {
      res.status(400).json({ success: false, error: 'Event description is required.' });
      return;
    }

    const ctx = await getUserContext(userId);
    const plan = await generateTomorrowPlan(eventDescription.trim(), ctx);

    res.json({ success: true, eventDescription, plan });
  } catch (err: any) {
    console.error('Tomorrow plan error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error preparing tomorrow plan.' });
  }
}

// 5. Conversational AI Fitness Coach
export async function chatWithFitnessCoach(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    const { message } = req.body;
    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ success: false, error: 'Message is required.' });
      return;
    }

    const ctx = await getUserContext(userId);

    // Get or create conversation
    let conversation = await prisma.aIConversation.findFirst({
      where: { userId, mode: 'general_chat' },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 8,
        },
      },
    });

    if (!conversation) {
      conversation = await prisma.aIConversation.create({
        data: {
          userId,
          mode: 'general_chat',
          title: 'FitWise Fitness Coach',
        },
        include: { messages: true },
      });
    }

    const history = (conversation.messages || [])
      .reverse()
      .map((m: any) => ({ role: m.role, content: m.content }));

    const reply = await getFitnessCoachChatReply(message.trim(), ctx, history);

    // Save message pair
    await prisma.aIMessage.createMany({
      data: [
        { conversationId: conversation.id, role: 'user', content: message.trim() },
        { conversationId: conversation.id, role: 'assistant', content: reply },
      ],
    });

    res.json({ success: true, reply });
  } catch (err: any) {
    console.error('Chat error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error conversing with fitness assistant.' });
  }
}

// 6. Get Chat History
export async function getChatHistory(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    const mode = (req.query.mode as string) || 'general_chat';

    const conversation = await prisma.aIConversation.findFirst({
      where: { userId, mode },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          take: 50,
        },
      },
    });

    res.json({
      success: true,
      messages: conversation ? conversation.messages : [],
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: 'Error fetching chat history.' });
  }
}
