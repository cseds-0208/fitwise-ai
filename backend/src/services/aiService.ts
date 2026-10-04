import { prisma } from '../prisma/client';

export interface UserContext {
  name: string;
  age: number;
  weightKg: number;
  heightCm: number;
  gender: string;
  fitnessGoal: string;
  activityLevel: string;
  dietaryPreference: string;
  allergies: string;
  preferredCuisine: string;
  foodBudget: string;
  calorieTarget: number;
  proteinTarget: number;
  carbsTarget: number;
  fatTarget: number;
  caloriesConsumed: number;
  proteinConsumed: number;
  carbsConsumed: number;
  fatConsumed: number;
  remainingCalories: number;
  remainingProtein: number;
}

export interface ParsedFoodItem {
  foodId?: string;
  foodName: string;
  servingQuantity: number;
  servingUnit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  confidence: number;
}

export interface FoodGuardianAdvice {
  verdict: 'fits_well' | 'fits_with_adjustments' | 'exceeds_budget';
  verdictTitle: string;
  headline: string;
  advice: string;
  portionSuggestion: string;
  nutritionalImpact: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  healthyAlternatives: string[];
  restOfDayStrategy: string;
  disclaimer: string;
}

export interface CravingAnalysis {
  craving: string;
  canFit: boolean;
  verdict: string;
  estimatedImpact: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  portionSuggestion: string;
  healthyAlternatives: Array<{
    name: string;
    description: string;
    calories: number;
    protein: number;
  }>;
  balanceStrategy: string;
}

export interface TomorrowStrategy {
  headline: string;
  preEventStrategy: string;
  eventPortionAdvice: string;
  proteinPriority: string;
  betterChoiceTips: string[];
  restOfDayBalance: string;
}

const MEDICAL_DISCLAIMER =
  'Nutrition and calorie estimates are approximate and for general fitness purposes. FitWise AI does not provide medical diagnosis or treatment.';

// Helper to call Gemini REST API if GEMINI_API_KEY exists
async function callGemini(prompt: string, systemInstruction?: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const payload: any = {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
    };
    if (systemInstruction) {
      payload.systemInstruction = {
        parts: [{ text: systemInstruction }],
      };
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.warn('Gemini API call returned non-200 status:', response.status);
      return null;
    }

    const data = await response.json();
    const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return candidateText || null;
  } catch (err) {
    console.warn('Gemini API error, falling back to expert nutrition engine:', err);
    return null;
  }
}

// -------------------------------------------------------------
// 1. NATURAL LANGUAGE FOOD LOGGING
// -------------------------------------------------------------
export async function parseNaturalLanguageFood(
  input: string,
  userContext?: Partial<UserContext>
): Promise<ParsedFoodItem[]> {
  const allFoods = await prisma.food.findMany();

  // Try LLM first if available
  const prompt = `You are FitWise AI Natural Language Food Parser.
The user described what they ate: "${input}".
Available database items include common foods like eggs, chicken breast, oats, white/brown rice, roti/chapati, dal, greek yogurt, milk, pizza, burger, salad, banana, apple, etc.

Return a strict JSON array of detected foods:
[
  {
    "foodName": string (best matched food name),
    "servingQuantity": number (multiplier of standard serving, e.g. 3 for 3 eggs, 2 for 2 chapatis, 1 for a bowl),
    "servingUnit": string,
    "calories": number,
    "protein": number,
    "carbs": number,
    "fat": number,
    "fiber": number
  }
]
Only return raw JSON without markdown code fences.`;

  const geminiResult = await callGemini(
    prompt,
    'You are a precision nutrition parser. Extract all items and quantities. Match with standard foods.'
  );

  if (geminiResult) {
    try {
      const cleaned = geminiResult.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item: any) => {
          // Find database match if possible for exact verified values
          const match = allFoods.find(
            (f) =>
              f.name.toLowerCase().includes(item.foodName.toLowerCase()) ||
              item.foodName.toLowerCase().includes(f.name.toLowerCase())
          );
          return {
            foodId: match?.id,
            foodName: match?.name || item.foodName,
            servingQuantity: Number(item.servingQuantity) || 1,
            servingUnit: item.servingUnit || match?.servingUnit || 'serving',
            calories: Math.round(Number(item.calories) || (match ? match.calories * (item.servingQuantity || 1) : 100)),
            protein: Math.round((Number(item.protein) || (match ? match.protein * (item.servingQuantity || 1) : 5)) * 10) / 10,
            carbs: Math.round((Number(item.carbs) || (match ? match.carbs * (item.servingQuantity || 1) : 10)) * 10) / 10,
            fat: Math.round((Number(item.fat) || (match ? match.fat * (item.servingQuantity || 1) : 3)) * 10) / 10,
            fiber: Math.round((Number(item.fiber) || (match ? match.fiber * (item.servingQuantity || 1) : 1)) * 10) / 10,
            confidence: 0.95,
          };
        });
      }
    } catch (e) {
      console.warn('Failed to parse Gemini JSON output for food parsing, running heuristic parser.');
    }
  }

  // Fallback: Intelligent Grounded Deterministic NLP Parser
  return parseNaturalLanguageFoodHeuristic(input, allFoods);
}

function parseNaturalLanguageFoodHeuristic(input: string, allFoods: any[]): ParsedFoodItem[] {
  const text = input.toLowerCase();
  const items: ParsedFoodItem[] = [];

  // Common keywords dictionary mapping to DB foods
  const patterns = [
    { regex: /(\d+)?\s*(whole\s+)?eggs?/i, keyword: 'egg', defaultQty: 2 },
    { regex: /(\d+)?\s*egg\s*whites?/i, keyword: 'egg white', defaultQty: 2 },
    { regex: /(\d+)?\s*(roti|rotis|chapati|chapatis)/i, keyword: 'roti', defaultQty: 2 },
    { regex: /(\d+)?\s*(bowl|cup|plate)?\s*(of\s+)?(dal|lentils|lentil)/i, keyword: 'dal', defaultQty: 1 },
    { regex: /(\d+)?\s*(g|grams|breast)?\s*(of\s+)?chicken/i, keyword: 'chicken', defaultQty: 1.5 },
    { regex: /(\d+)?\s*(bowl|cup|plate)?\s*(of\s+)?(rice|basmati)/i, keyword: 'rice', defaultQty: 1 },
    { regex: /(\d+)?\s*(bowl|cup)?\s*(of\s+)?(oats|oatmeal)/i, keyword: 'oats', defaultQty: 1 },
    { regex: /(\d+)?\s*(slice|slices)?\s*(of\s+)?(bread|toast)/i, keyword: 'bread', defaultQty: 2 },
    { regex: /(\d+)?\s*(slice|slices)?\s*(of\s+)?pizza/i, keyword: 'pizza', defaultQty: 2 },
    { regex: /(\d+)?\s*burger/i, keyword: 'burger', defaultQty: 1 },
    { regex: /(\d+)?\s*(order|portion)?\s*(of\s+)?(fries|french fries)/i, keyword: 'fries', defaultQty: 1 },
    { regex: /(\d+)?\s*(scoop|bowl)?\s*(of\s+)?(ice cream)/i, keyword: 'ice cream', defaultQty: 1 },
    { regex: /(\d+)?\s*(bar|piece)?\s*(of\s+)?chocolate/i, keyword: 'chocolate', defaultQty: 1 },
    { regex: /(\d+)?\s*(cup|bowl)?\s*(of\s+)?(yogurt|curd)/i, keyword: 'yogurt', defaultQty: 1 },
    { regex: /(\d+)?\s*banana/i, keyword: 'banana', defaultQty: 1 },
    { regex: /(\d+)?\s*apple/i, keyword: 'apple', defaultQty: 1 },
    { regex: /(\d+)?\s*(bowl|cup)?\s*(of\s+)?salad/i, keyword: 'salad', defaultQty: 1 },
    { regex: /(\d+)?\s*(cup|bowl)?\s*(of\s+)?(paneer)/i, keyword: 'paneer', defaultQty: 1 },
    { regex: /(\d+)?\s*(cup|bowl)?\s*(of\s+)?(tofu)/i, keyword: 'tofu', defaultQty: 1 },
    { regex: /(\d+)?\s*(cup|bowl)?\s*(of\s+)?(chickpeas|chana)/i, keyword: 'chickpeas', defaultQty: 1 },
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern.regex);
    if (match) {
      let qty = pattern.defaultQty;
      if (match[1] && !isNaN(Number(match[1]))) {
        qty = Number(match[1]);
      }

      // Find best matching food in database
      const matchedFood = allFoods.find((f) => f.name.toLowerCase().includes(pattern.keyword));
      if (matchedFood) {
        items.push({
          foodId: matchedFood.id,
          foodName: matchedFood.name,
          servingQuantity: qty,
          servingUnit: matchedFood.servingUnit,
          calories: Math.round(matchedFood.calories * qty),
          protein: Math.round(matchedFood.protein * qty * 10) / 10,
          carbs: Math.round(matchedFood.carbs * qty * 10) / 10,
          fat: Math.round(matchedFood.fat * qty * 10) / 10,
          fiber: Math.round(matchedFood.fiber * qty * 10) / 10,
          confidence: 0.9,
        });
      }
    }
  }

  // If nothing matched via patterns, search words against food database
  if (items.length === 0) {
    for (const food of allFoods) {
      const simpleName = food.name.toLowerCase().split(' ')[0];
      if (simpleName.length > 3 && text.includes(simpleName)) {
        items.push({
          foodId: food.id,
          foodName: food.name,
          servingQuantity: 1,
          servingUnit: food.servingUnit,
          calories: Math.round(food.calories),
          protein: food.protein,
          carbs: food.carbs,
          fat: food.fat,
          fiber: food.fiber,
          confidence: 0.8,
        });
      }
    }
  }

  // Fallback if still empty: generic estimated item
  if (items.length === 0) {
    items.push({
      foodName: input.length > 40 ? input.substring(0, 37) + '...' : input,
      servingQuantity: 1,
      servingUnit: 'portion',
      calories: 250,
      protein: 10,
      carbs: 35,
      fat: 8,
      fiber: 2,
      confidence: 0.6,
    });
  }

  return items;
}

// -------------------------------------------------------------
// 2. AI FOOD GUARDIAN ("Before you eat it, ask your AI")
// -------------------------------------------------------------
export async function getFoodGuardianAdvice(
  plannedFoodInput: string,
  ctx: UserContext
): Promise<FoodGuardianAdvice> {
  const prompt = `You are FitWise AI Food Guardian.
Core Philosophy: "Before you eat it, ask your AI."
CRITICAL INSTRUCTION:
- Do NOT automatically say that junk food is forbidden or bad.
- Never shame or guilt the user for wanting pizza, chocolate, burgers, or ice cream.
- Provide empowering, supportive, non-judgmental guidance that explains portion control, protein pairing, and macro fitting.

User Stats & Goals:
- Goal: ${ctx.fitnessGoal} (Calorie Target: ${ctx.calorieTarget} kcal, Protein Target: ${ctx.proteinTarget}g)
- Consumed Today: ${ctx.caloriesConsumed} kcal, ${ctx.proteinConsumed}g protein
- Remaining Today: ${ctx.remainingCalories} kcal, ${ctx.remainingProtein}g protein
- Dietary Preference: ${ctx.dietaryPreference}, Allergies: ${ctx.allergies}
- User's Plan: "${plannedFoodInput}"

Respond in strict JSON with the following schema:
{
  "verdict": "fits_well" | "fits_with_adjustments" | "exceeds_budget",
  "verdictTitle": string (e.g. "Yes, It Can Fit With Smart Portions!"),
  "headline": string,
  "advice": string (supportive explanation, how it impacts remaining calories/protein),
  "portionSuggestion": string (e.g. "Stick to 1-2 slices instead of 4"),
  "nutritionalImpact": {
    "calories": number,
    "protein": number,
    "carbs": number,
    "fat": number
  },
  "healthyAlternatives": [string, string],
  "restOfDayStrategy": string
}
Only return raw JSON without markdown backticks.`;

  const geminiResult = await callGemini(
    prompt,
    'You are a supportive, science-backed fitness coach and AI Food Guardian. Always encourage moderation and smart swaps over restriction.'
  );

  if (geminiResult) {
    try {
      const cleaned = geminiResult.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      return {
        ...parsed,
        disclaimer: MEDICAL_DISCLAIMER,
      };
    } catch (e) {
      console.warn('Failed to parse Gemini response for Food Guardian, running expert rule engine.');
    }
  }

  // Heuristic Grounded Engine
  return evaluateFoodGuardianHeuristic(plannedFoodInput, ctx);
}

function evaluateFoodGuardianHeuristic(input: string, ctx: UserContext): FoodGuardianAdvice {
  const text = input.toLowerCase();

  // Estimate food calories and protein from query
  let estCalories = 350;
  let estProtein = 12;
  let estCarbs = 40;
  let estFat = 14;
  let foodName = 'your planned meal';
  let portion = '1 moderate portion';
  let healthyAlternatives = ['Pair with a grilled chicken or tofu salad', 'Drink a large glass of water before eating'];

  if (text.includes('pizza')) {
    foodName = 'Pizza';
    estCalories = text.includes('2') ? 580 : 300;
    estProtein = 14;
    estCarbs = 36;
    estFat = 12;
    portion = '1 to 2 slices (thin crust preferred)';
    healthyAlternatives = [
      'Pair 1 slice with a high-protein Greek salad or chicken breast skewers',
      'Air-fry a homemade pita bread pizza with light mozzarella and veggies',
    ];
  } else if (text.includes('burger')) {
    foodName = 'Burger';
    estCalories = 540;
    estProtein = 28;
    estCarbs = 42;
    estFat = 26;
    portion = '1 regular burger, optionally with single patty and no extra mayo';
    healthyAlternatives = [
      'Wrap in lettuce or swap French fries for a side garden salad',
      'Lean homemade turkey or black bean patty on a whole-wheat bun',
    ];
  } else if (text.includes('chocolate')) {
    foodName = 'Chocolate';
    estCalories = 200;
    estProtein = 2.5;
    estCarbs = 22;
    estFat = 12;
    portion = '2 to 3 squares (approx 25-30g)';
    healthyAlternatives = [
      '85% Dark Chocolate (richer polyphenols & higher satiety)',
      '1 bowl of Greek yogurt topped with a teaspoon of cocoa powder and berries',
    ];
  } else if (text.includes('ice cream')) {
    foodName = 'Ice Cream';
    estCalories = 250;
    estProtein = 4;
    estCarbs = 30;
    estFat = 12;
    portion = '1 scoop (approx 100g)';
    healthyAlternatives = [
      'Frozen banana blended with chocolate whey protein (protein ice cream)',
      'Low-calorie high-protein ice cream (like Halo Top)',
    ];
  } else if (text.includes('fries') || text.includes('chips')) {
    foodName = 'Fries / Chips';
    estCalories = 360;
    estProtein = 4;
    estCarbs = 48;
    estFat = 18;
    portion = 'Small handful or share a portion with a friend';
    healthyAlternatives = ['Air-fried spiced sweet potato wedges', 'Roasted chickpeas or air-popped popcorn'];
  } else if (text.includes('biryani')) {
    foodName = 'Biryani';
    estCalories = 520;
    estProtein = 26;
    estCarbs = 58;
    estFat = 18;
    portion = '1 medium bowl with extra cucumber raita';
    healthyAlternatives = ['Load up on chicken/paneer pieces for protein and take half rice portion', 'Cucumber raita for digestive cooling'];
  }

  const remainingCals = ctx.remainingCalories;
  let verdict: 'fits_well' | 'fits_with_adjustments' | 'exceeds_budget';
  let verdictTitle: string;
  let headline: string;
  let advice: string;

  if (remainingCals >= estCalories + 150) {
    verdict = 'fits_well';
    verdictTitle = '✅ Fits Nicely into Today’s Plan';
    headline = `${foodName} comfortably fits within your remaining ${remainingCals} kcal budget!`;
    advice = `You have plenty of room in today's calorie budget. Enjoy ${foodName} mindfully without any guilt. Since your fitness goal is ${ctx.fitnessGoal.replace('_', ' ')}, aim to hit your remaining ${ctx.remainingProtein}g of protein with your other meals.`;
  } else if (remainingCals >= estCalories - 100) {
    verdict = 'fits_with_adjustments';
    verdictTitle = '⚡ Fits With Minor Portion Adjustments';
    headline = `${foodName} can fit today, but portion awareness is key.`;
    advice = `${foodName} will consume around ${estCalories} kcal out of your remaining ${remainingCals} kcal. Rather than skipping it, stick to ${portion} and complement it with lean protein so you stay satiated.`;
  } else {
    verdict = 'exceeds_budget';
    verdictTitle = '💡 High Caloric Density for Remaining Budget';
    headline = `${foodName} may put you slightly over today's ${ctx.calorieTarget} kcal target.`;
    advice = `You have ${remainingCals} kcal remaining today, while ${foodName} is around ${estCalories} kcal. Remember: fitness is about weekly consistency, not single-meal perfection. If you decide to eat it, enjoy a smaller portion and balance with a light high-protein dinner or a brisk 20-minute walk!`;
  }

  const restOfDayStrategy =
    ctx.remainingProtein > 30
      ? `Prioritize lean protein (like grilled chicken, egg whites, Greek yogurt, or tofu) for your next meal so you hit your ${ctx.proteinTarget}g protein target.`
      : `Keep your next meal light, fiber-rich (lots of greens & vegetables), and drink plenty of water to stay hydrated.`;

  return {
    verdict,
    verdictTitle,
    headline,
    advice,
    portionSuggestion: portion,
    nutritionalImpact: {
      calories: estCalories,
      protein: estProtein,
      carbs: estCarbs,
      fat: estFat,
    },
    healthyAlternatives,
    restOfDayStrategy,
    disclaimer: MEDICAL_DISCLAIMER,
  };
}

// -------------------------------------------------------------
// 3. FOOD CRAVING MODE ("I'm Craving...")
// -------------------------------------------------------------
export async function analyzeCraving(
  cravingName: string,
  ctx: UserContext
): Promise<CravingAnalysis> {
  const prompt = `You are FitWise AI Craving Specialist.
User is experiencing a craving for: "${cravingName}".
User Context:
- Goal: ${ctx.fitnessGoal}
- Calorie target: ${ctx.calorieTarget} kcal (Remaining: ${ctx.remainingCalories} kcal)
- Protein target: ${ctx.proteinTarget}g (Remaining: ${ctx.remainingProtein}g)

Provide a 5-step craving analysis in strict JSON:
{
  "craving": "${cravingName}",
  "canFit": boolean,
  "verdict": string (Empowering, non-shaming statement),
  "estimatedImpact": { "calories": number, "protein": number, "carbs": number, "fat": number },
  "portionSuggestion": string,
  "healthyAlternatives": [
    { "name": string, "description": string, "calories": number, "protein": number },
    { "name": string, "description": string, "calories": number, "protein": number }
  ],
  "balanceStrategy": string
}
Only return raw JSON without markdown.`;

  const geminiResult = await callGemini(
    prompt,
    'Analyze food craving with scientific empathy. Give healthy swaps that genuinely satisfy taste and texture.'
  );

  if (geminiResult) {
    try {
      const cleaned = geminiResult.replace(/```json/gi, '').replace(/```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (e) {
      console.warn('Gemini craving parse failed, using heuristic.');
    }
  }

  // Heuristic Craving Dictionary
  const cravingsDb: Record<string, Partial<CravingAnalysis>> = {
    pizza: {
      craving: 'Pizza',
      canFit: ctx.remainingCalories >= 280,
      verdict: 'Pizza can definitely fit into your fitness plan with portion mindfulness.',
      estimatedImpact: { calories: 290, protein: 12, carbs: 32, fat: 12 },
      portionSuggestion: '1 to 2 slices of thin crust pizza.',
      healthyAlternatives: [
        {
          name: 'High-Protein Pita Pizza',
          description: 'Whole wheat pita topped with tomato purée, oregano, light mozzarella, and grilled chicken or paneer.',
          calories: 220,
          protein: 20,
        },
        {
          name: 'Portobello Mushroom Pizza Caps',
          description: 'Baked mushroom caps loaded with basil, marinara, and melted mozzarella.',
          calories: 140,
          protein: 9,
        },
      ],
      balanceStrategy:
        'Have a leafy green salad or whey shake first. This delivers satiety and prevents overeating slices.',
    },
    burger: {
      craving: 'Burger',
      canFit: ctx.remainingCalories >= 450,
      verdict: 'Burgers have solid protein, but watch out for calorie-dense sauces and sides.',
      estimatedImpact: { calories: 535, protein: 30, carbs: 40, fat: 28 },
      portionSuggestion: 'Single patty burger without extra mayo, skip liquid calorie sodas.',
      healthyAlternatives: [
        {
          name: 'Gourmet Lean Turkey / Veggie Burger',
          description: 'Grilled 93% lean patty with avocado, tomato, and red onion on a brioche bun.',
          calories: 360,
          protein: 34,
        },
        {
          name: 'Protein-Style Lettuce Wrap Burger',
          description: 'Grass-fed beef or grilled paneer patty wrapped in crisp iceberg lettuce with mustard.',
          calories: 280,
          protein: 28,
        },
      ],
      balanceStrategy:
        'Swap French fries for a side of crunchy pickles or apple slices, keeping carbs in check.',
    },
    chocolate: {
      craving: 'Chocolate',
      canFit: ctx.remainingCalories >= 180,
      verdict: 'Chocolate satisfies sweet cravings quickly without ruining your day when portioned.',
      estimatedImpact: { calories: 215, protein: 3, carbs: 24, fat: 12 },
      portionSuggestion: '3 to 4 squares (around 25-30 grams) of quality chocolate.',
      healthyAlternatives: [
        {
          name: 'Greek Yogurt Dark Cocoa Bowl',
          description: 'Cold Greek yogurt whipped with raw cacao powder, a drop of honey, and sliced strawberries.',
          calories: 130,
          protein: 15,
        },
        {
          name: '85% Single-Origin Dark Chocolate',
          description: 'Intense cocoa profile with 70% less sugar and high antioxidant flavanols.',
          calories: 160,
          protein: 3,
        },
      ],
      balanceStrategy:
        'Eat it slowly after a balanced meal rather than on an empty stomach to avoid blood sugar spikes.',
    },
    'ice cream': {
      craving: 'Ice Cream',
      canFit: ctx.remainingCalories >= 200,
      verdict: 'Cold, creamy, and completely manageable in a single controlled scoop.',
      estimatedImpact: { calories: 210, protein: 4, carbs: 25, fat: 11 },
      portionSuggestion: '1 regular scoop (100g) in a bowl rather than a waffle cone.',
      healthyAlternatives: [
        {
          name: 'Anabolic "Nice Cream"',
          description: 'Blended frozen banana, 1 scoop vanilla whey protein, and a splash of almond milk.',
          calories: 190,
          protein: 24,
        },
        {
          name: 'Greek Yogurt Berry Freeze',
          description: 'Greek yogurt frozen for 30 minutes with crushed blueberries and cinnamon.',
          calories: 110,
          protein: 12,
        },
      ],
      balanceStrategy: 'Drink a glass of chilled water first and savor every spoonful with a small dessert spoon.',
    },
    chips: {
      craving: 'Potato Chips & Savory Snacks',
      canFit: ctx.remainingCalories >= 160,
      verdict: 'The crunch is what you crave! Swap saturated-fat frying for air-popped alternatives.',
      estimatedImpact: { calories: 160, protein: 2, carbs: 15, fat: 10 },
      portionSuggestion: '1 small individual serving (30g) poured into a small bowl (avoid eating from bag).',
      healthyAlternatives: [
        {
          name: 'Crispy Air-Fried Chickpeas',
          description: 'Cooked chickpeas tossed with smoked paprika, sea salt, and air-fried until crunchy.',
          calories: 140,
          protein: 7,
        },
        {
          name: 'Salt & Vinegar Cucumber Chips',
          description: 'Paper-thin cucumber rounds tossed with apple cider vinegar and Himalayan salt.',
          calories: 25,
          protein: 1,
        },
      ],
      balanceStrategy: 'Ensure your electrolytes and sodium levels are balanced; thirst often masquerades as chip cravings.',
    },
    'fried food': {
      craving: 'Fried Crispy Food',
      canFit: ctx.remainingCalories >= 350,
      verdict: 'Crispy textures are craved for crunch. Air frying captures 90% of the crunch with 80% less oil.',
      estimatedImpact: { calories: 380, protein: 12, carbs: 36, fat: 22 },
      portionSuggestion: '1 piece or palm-sized portion.',
      healthyAlternatives: [
        {
          name: 'Cornflake-Crusted Air-Fried Chicken Tenders',
          description: 'Chicken tenders coated in crushed cornflakes and baked to golden crunch.',
          calories: 210,
          protein: 28,
        },
        {
          name: 'Air-Fried Crispy Tofu / Paneer Bites',
          description: 'Cubed tofu or paneer tossed in cornstarch, chili flakes, and air-fried.',
          calories: 180,
          protein: 14,
        },
      ],
      balanceStrategy: 'Pair with high-fiber crunchy veggies (celery, cucumbers, carrots) to amplify satiety.',
    },
  };

  const key = Object.keys(cravingsDb).find((k) => cravingName.toLowerCase().includes(k)) || 'pizza';
  const match = cravingsDb[key] || cravingsDb.pizza;

  return {
    craving: cravingName,
    canFit: ctx.remainingCalories >= (match.estimatedImpact?.calories || 250),
    verdict: match.verdict || 'Can fit into your day with portion awareness.',
    estimatedImpact: match.estimatedImpact || { calories: 250, protein: 5, carbs: 30, fat: 12 },
    portionSuggestion: match.portionSuggestion || '1 moderate serving.',
    healthyAlternatives: match.healthyAlternatives || [
      { name: 'High Protein Alternative', description: 'Smart swap with more protein and fiber.', calories: 200, protein: 18 },
    ],
    balanceStrategy: match.balanceStrategy || 'Drink water and eat a protein source first.',
  };
}

// -------------------------------------------------------------
// 4. TOMORROW PLANNER
// -------------------------------------------------------------
export async function generateTomorrowPlan(
  eventDescription: string,
  ctx: UserContext
): Promise<TomorrowStrategy> {
  const prompt = `You are FitWise AI Tomorrow Event Planner.
User has an upcoming event/meals: "${eventDescription}".
User Stats:
- Goal: ${ctx.fitnessGoal}
- Daily Calories: ${ctx.calorieTarget} kcal, Daily Protein: ${ctx.proteinTarget}g

Design a practical, encouraging survival strategy that avoids extreme restriction, starvation, or guilt.
Return strict JSON:
{
  "headline": string,
  "preEventStrategy": string (What to eat earlier in the day to prevent bingeing),
  "eventPortionAdvice": string (How to navigate the event, food selection, alcohol/sodas),
  "proteinPriority": string (How to ensure protein goal is reached),
  "betterChoiceTips": [string, string, string],
  "restOfDayBalance": string (Gentle, sustainable balance for next day without fasting)
}
Only return raw JSON without markdown.`;

  const geminiResult = await callGemini(
    prompt,
    'Design an event nutrition strategy. Never suggest skipping meals or extreme fasting.'
  );

  if (geminiResult) {
    try {
      const cleaned = geminiResult.replace(/```json/gi, '').replace(/```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (e) {
      console.warn('Gemini tomorrow plan failed, running heuristic.');
    }
  }

  // Heuristic Tomorrow Planner
  return {
    headline: `Smart Event Gameplan: Enjoy Your Event & Stay on Track!`,
    preEventStrategy:
      'Do NOT starve or skip meals before the event! Eat a high-protein, high-fiber breakfast (e.g., egg white omelet with spinach, or Greek yogurt with berries). This stabilizes ghrelin (hunger hormone) so you enter the event in calm control rather than ravenous.',
    eventPortionAdvice:
      'Scan the food spread before loading your plate. Fill 50% of your first plate with protein skewers, lean meats, or salad. Take 1-2 items you genuinely love (e.g., 2 slices of pizza or 1 slice of birthday cake) and eat them slowly without rushing.',
    proteinPriority:
      `Front-load your protein early in the day (aim for 50-60g of your ${ctx.proteinTarget}g target before the party via whey protein, egg whites, or chicken breast) so you do not have to stress about protein during celebration meals.`,
    betterChoiceTips: [
      'Alternate every alcoholic or sugary drink with a full glass of sparkling or still water with lemon.',
      'Eat sitting down rather than standing by the buffet table to prevent mindless grazing.',
      'Savor your favorite treat completely without guilt — one celebration meal will never undo weeks of consistent training.',
    ],
    restOfDayBalance:
      'The morning after, simply return to your normal FitWise meal schedule. Drink an extra 500ml of water, take a relaxing 30-minute walk, and avoid punishing yourself with extreme fasting or compensatory cardio.',
  };
}

// -------------------------------------------------------------
// 5. CONVERSATIONAL AI FITNESS COACH
// -------------------------------------------------------------
export async function getFitnessCoachChatReply(
  userMessage: string,
  ctx: UserContext,
  chatHistory: Array<{ role: string; content: string }> = []
): Promise<string> {
  const prompt = `You are FitWise AI, an empathetic, evidence-based fitness and nutrition assistant.
User Profile:
- Name: ${ctx.name}
- Age: ${ctx.age}, Weight: ${ctx.weightKg}kg, Height: ${ctx.heightCm}cm
- Goal: ${ctx.fitnessGoal} (Calories: ${ctx.calorieTarget} kcal, Protein: ${ctx.proteinTarget}g)
- Diet: ${ctx.dietaryPreference}, Allergies: ${ctx.allergies}, Cuisine: ${ctx.preferredCuisine}
- Consumed today: ${ctx.caloriesConsumed} kcal, Remaining: ${ctx.remainingCalories} kcal
- Budget: ${ctx.foodBudget}

User asks: "${userMessage}"

Guidelines:
- Give concise, highly actionable, encouraging advice.
- Personalize recommendations using the user's specific targets and dietary preferences.
- If asked about medical symptoms, recommend consulting a doctor.
- Answer directly in 2-3 clear paragraphs with bullet points where appropriate.`;

  const geminiResult = await callGemini(
    prompt,
    'You are FitWise AI conversational fitness coach. Be encouraging, concise, and scientifically accurate.'
  );

  if (geminiResult) {
    return geminiResult;
  }

  // Heuristic Grounded Q&A Fallback
  const q = userMessage.toLowerCase();

  if (q.includes('protein') && (q.includes('how much') || q.includes('target'))) {
    return `For your goal of **${ctx.fitnessGoal.replace('_', ' ')}**, your personalized daily protein target is **${ctx.proteinTarget} grams** (~${(ctx.proteinTarget / ctx.weightKg).toFixed(1)}g per kg of your ${ctx.weightKg}kg body weight).\n\nThis amount optimizes muscle protein synthesis, spares lean mass during fat loss, and keeps you satiated throughout the day. Today you have logged **${ctx.proteinConsumed}g**, leaving **${ctx.remainingProtein}g** to go!`;
  }

  if (q.includes('after workout') || q.includes('post workout') || q.includes('post-workout')) {
    return `Great question! The optimal post-workout meal combines **fast-digesting protein** (25–35g) to kickstart muscle repair, and **complex carbohydrates** (30–60g) to replenish depleted glycogen stores.\n\n* **Option 1 (Quick):** 1 scoop Whey Protein Isolate + 1 ripe banana + 300ml water.\n* **Option 2 (Meal):** 150g Grilled Chicken Breast or Paneer with 1 cup White Basmati Rice and steamed greens.\n* **Option 3 (Plant-based):** Tofu scramble with sweet potato and black beans.\n\nAim to consume this within 1 to 2 hours of finishing your training session!`;
  }

  if (q.includes('replace eggs') || (q.includes('don\'t eat eggs') || q.includes('egg alternative'))) {
    return `If you don't eat eggs, here are excellent high-protein replacements that match the nutritional profile of 2 large whole eggs (~140 kcal, 13g protein, 10g fat):\n\n* **Paneer or Tofu:** 70g paneer or 120g firm tofu delivers ~13g high-quality protein.\n* **Greek Yogurt:** 150g plain Greek yogurt provides ~15g protein with zero prep time.\n* **Soya Chunks:** 25g dry soya chunks (cooked in spices) gives ~13g protein with virtually no fat.\n* **Cottage Cheese:** 100g low-fat cottage cheese delivers ~12g protein.\n\nWhich of these best suits your preferred cuisine?`;
  }

  if (q.includes('budget') || q.includes('$5') || q.includes('cheap')) {
    return `Eating high protein on a budget is completely doable! Here are high-protein, cost-effective staples that cost under $3–$5 per meal:\n\n1. **Eggs & Whole Wheat Toast:** 3 large eggs + 2 slices of whole wheat bread (~$1.20, 25g protein, 350 kcal).\n2. **Lentils (Dal) & Rice Bowl:** 1 cup cooked lentils with brown or basmati rice (~$0.80, 16g protein, high fiber).\n3. **Canned Tuna Salad:** 1 can chunk light tuna in water mixed with mustard or light mayo and celery (~$1.50, 30g protein, 140 kcal).\n4. **Peanut Butter & Oats Porridge:** 50g rolled oats + 2 tbsp natural peanut butter (~$0.90, 15g protein, 350 kcal).\n\nThese staples provide maximum nutritional density per dollar spent!`;
  }

  if (q.includes('missed') && q.includes('workout')) {
    return `Don't stress! Consistency over months and years matters far more than any single missed workout.\n\nHere is how to handle it:\n* **Do NOT try to double up workouts** tomorrow (this leads to excessive fatigue or injury risk).\n* Simply shift your workout schedule forward by one day, or treat today as an active recovery day (go for a 20-minute walk or do light stretching).\n* Keep your nutrition on point: stick close to your ${ctx.calorieTarget} kcal target and make sure you hit your ${ctx.proteinTarget}g of protein to support recovery!`;
  }

  return `Based on your profile as a ${ctx.age}-year-old aiming for **${ctx.fitnessGoal.replace('_', ' ')}** with a daily target of **${ctx.calorieTarget} kcal** and **${ctx.proteinTarget}g protein**:\n\nRemember to prioritize whole, minimally processed foods, stay hydrated with at least ${Math.round(ctx.weightKg * 35 / 250)} glasses of water daily, and ask your AI Food Guardian before making spontaneous food decisions! Is there a specific meal, ingredient, or workout question you'd like guidance on?`;
}
