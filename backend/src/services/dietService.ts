import { prisma } from '../prisma/client';

export interface FoodAlternative {
  foodId: string;
  name: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  reason: string;
}

export async function generateDietPlanForUser(userId: string) {
  const profile = await prisma.userProfile.findUnique({ where: { userId } });
  const target = await prisma.nutritionTarget.findUnique({ where: { userId } });

  if (!profile || !target) {
    throw new Error('Profile and nutrition targets must exist before generating a diet plan.');
  }

  const isVeg = profile.dietaryPreference === 'vegetarian' || profile.dietaryPreference === 'vegan';
  const isVegan = profile.dietaryPreference === 'vegan';
  const allergiesList = profile.allergies.toLowerCase().split(',').map((a) => a.trim()).filter(Boolean);

  // Fetch foods matching dietary restrictions
  let allFoods = await prisma.food.findMany();

  // Filter by diet
  allFoods = allFoods.filter((f) => {
    if (isVegan && !f.isVegan) return false;
    if (isVeg && !f.isVegetarian) return false;
    // Filter out allergens
    if (f.allergens && allergiesList.some((al) => al !== 'none' && f.allergens?.toLowerCase().includes(al))) {
      return false;
    }
    return true;
  });

  const totalCals = target.dailyCalories;
  const totalProt = target.dailyProteinGrams;

  // Meal calorie breakdown:
  // Breakfast: 25%, Morning Snack: 10%, Lunch: 35%, Evening Snack: 10%, Dinner: 20%
  const mealsConfig = [
    { type: 'breakfast', title: 'Power Breakfast', calRatio: 0.25, protRatio: 0.25 },
    { type: 'morning_snack', title: 'Morning Vitality Snack', calRatio: 0.1, protRatio: 0.12 },
    { type: 'lunch', title: 'High-Energy Balanced Lunch', calRatio: 0.35, protRatio: 0.35 },
    { type: 'evening_snack', title: 'Pre-Workout / Afternoon Fuel', calRatio: 0.1, protRatio: 0.12 },
    { type: 'dinner', title: 'Restorative Lean Dinner', calRatio: 0.2, protRatio: 0.16 },
  ];

  // Deactivate existing diet plans
  await prisma.dietPlan.updateMany({
    where: { userId },
    data: { isActive: false },
  });

  const dietPlan = await prisma.dietPlan.create({
    data: {
      userId,
      title: `Personalized ${profile.fitnessGoal.replace('_', ' ').toUpperCase()} Plan (${profile.dietaryPreference.replace('_', ' ')})`,
      targetCalories: totalCals,
      targetProtein: totalProt,
      targetCarbs: target.dailyCarbsGrams,
      targetFat: target.dailyFatGrams,
      isActive: true,
    },
  });

  for (const config of mealsConfig) {
    const mealCals = Math.round(totalCals * config.calRatio);
    const mealProt = Math.round(totalProt * config.protRatio);

    const meal = await prisma.dietMeal.create({
      data: {
        dietPlanId: dietPlan.id,
        mealType: config.type,
        title: config.title,
        totalCalories: mealCals,
        totalProtein: mealProt,
        totalCarbs: Math.round((mealCals - mealProt * 4) * 0.6 / 4),
        totalFat: Math.round((mealCals - mealProt * 4) * 0.4 / 9),
      },
    });

    // Populate items based on meal type & food categories
    const itemsToCreate: any[] = [];

    if (config.type === 'breakfast') {
      const proteinFood = allFoods.find((f) => f.category === 'protein') || allFoods[0];
      const carbFood = allFoods.find((f) => f.category === 'carbohydrates') || allFoods[1];
      const fruitFood = allFoods.find((f) => f.category === 'fruits');

      if (proteinFood) {
        itemsToCreate.push({
          dietMealId: meal.id,
          foodId: proteinFood.id,
          name: proteinFood.name,
          quantity: proteinFood.name.includes('Egg') ? 3 : 100,
          unit: proteinFood.servingUnit,
          calories: Math.round(proteinFood.calories * (proteinFood.name.includes('Egg') ? 3 : 1)),
          protein: Math.round(proteinFood.protein * (proteinFood.name.includes('Egg') ? 3 : 1)),
          carbs: Math.round(proteinFood.carbs * (proteinFood.name.includes('Egg') ? 3 : 1)),
          fat: Math.round(proteinFood.fat * (proteinFood.name.includes('Egg') ? 3 : 1)),
        });
      }
      if (carbFood) {
        itemsToCreate.push({
          dietMealId: meal.id,
          foodId: carbFood.id,
          name: carbFood.name,
          quantity: 1,
          unit: carbFood.servingUnit,
          calories: carbFood.calories,
          protein: carbFood.protein,
          carbs: carbFood.carbs,
          fat: carbFood.fat,
        });
      }
      if (fruitFood) {
        itemsToCreate.push({
          dietMealId: meal.id,
          foodId: fruitFood.id,
          name: fruitFood.name,
          quantity: 1,
          unit: fruitFood.servingUnit,
          calories: fruitFood.calories,
          protein: fruitFood.protein,
          carbs: fruitFood.carbs,
          fat: fruitFood.fat,
        });
      }
    } else if (config.type === 'morning_snack') {
      const dairyOrProtein = allFoods.find((f) => f.category === 'dairy' || f.category === 'protein') || allFoods[0];
      const nutOrFruit = allFoods.find((f) => f.category === 'healthy_fats' || f.category === 'fruits') || allFoods[2];

      if (dairyOrProtein) {
        itemsToCreate.push({
          dietMealId: meal.id,
          foodId: dairyOrProtein.id,
          name: dairyOrProtein.name,
          quantity: 1,
          unit: dairyOrProtein.servingUnit,
          calories: dairyOrProtein.calories,
          protein: dairyOrProtein.protein,
          carbs: dairyOrProtein.carbs,
          fat: dairyOrProtein.fat,
        });
      }
      if (nutOrFruit) {
        itemsToCreate.push({
          dietMealId: meal.id,
          foodId: nutOrFruit.id,
          name: nutOrFruit.name,
          quantity: 1,
          unit: nutOrFruit.servingUnit,
          calories: nutOrFruit.calories,
          protein: nutOrFruit.protein,
          carbs: nutOrFruit.carbs,
          fat: nutOrFruit.fat,
        });
      }
    } else if (config.type === 'lunch') {
      const leanProtein = allFoods.find((f) => f.category === 'protein' && !f.name.includes('Egg')) || allFoods[0];
      const complexCarb = allFoods.find((f) => f.category === 'carbohydrates' && !f.name.includes('Oats')) || allFoods[1];
      const veg = allFoods.find((f) => f.category === 'vegetables') || allFoods[3];

      if (leanProtein) {
        itemsToCreate.push({
          dietMealId: meal.id,
          foodId: leanProtein.id,
          name: leanProtein.name,
          quantity: leanProtein.servingSize === 100 ? 150 : 1.5,
          unit: leanProtein.servingUnit,
          calories: Math.round(leanProtein.calories * 1.5),
          protein: Math.round(leanProtein.protein * 1.5),
          carbs: Math.round(leanProtein.carbs * 1.5),
          fat: Math.round(leanProtein.fat * 1.5),
        });
      }
      if (complexCarb) {
        itemsToCreate.push({
          dietMealId: meal.id,
          foodId: complexCarb.id,
          name: complexCarb.name,
          quantity: 1.5,
          unit: complexCarb.servingUnit,
          calories: Math.round(complexCarb.calories * 1.5),
          protein: Math.round(complexCarb.protein * 1.5),
          carbs: Math.round(complexCarb.carbs * 1.5),
          fat: Math.round(complexCarb.fat * 1.5),
        });
      }
      if (veg) {
        itemsToCreate.push({
          dietMealId: meal.id,
          foodId: veg.id,
          name: veg.name,
          quantity: 1.5,
          unit: veg.servingUnit,
          calories: Math.round(veg.calories * 1.5),
          protein: Math.round(veg.protein * 1.5),
          carbs: Math.round(veg.carbs * 1.5),
          fat: Math.round(veg.fat * 1.5),
        });
      }
    } else if (config.type === 'evening_snack') {
      const quickProtein = allFoods.find((f) => f.name.includes('Whey') || f.name.includes('Yogurt') || f.category === 'protein') || allFoods[0];
      const fruit = allFoods.find((f) => f.category === 'fruits') || allFoods[4];

      if (quickProtein) {
        itemsToCreate.push({
          dietMealId: meal.id,
          foodId: quickProtein.id,
          name: quickProtein.name,
          quantity: 1,
          unit: quickProtein.servingUnit,
          calories: quickProtein.calories,
          protein: quickProtein.protein,
          carbs: quickProtein.carbs,
          fat: quickProtein.fat,
        });
      }
      if (fruit) {
        itemsToCreate.push({
          dietMealId: meal.id,
          foodId: fruit.id,
          name: fruit.name,
          quantity: 1,
          unit: fruit.servingUnit,
          calories: fruitFoodCals(fruit),
          protein: fruit.protein,
          carbs: fruit.carbs,
          fat: fruit.fat,
        });
      }
    } else {
      // Dinner
      const dinnerProtein = allFoods.find((f) => f.category === 'protein' && (f.name.includes('Salmon') || f.name.includes('Tofu') || f.name.includes('Paneer') || f.name.includes('Chicken'))) || allFoods[0];
      const dinnerVeg = allFoods.find((f) => f.category === 'vegetables' && !f.name.includes('Broccoli')) || allFoods[3];
      const lightCarb = allFoods.find((f) => f.name.includes('Sweet Potato') || f.name.includes('Quinoa') || f.category === 'carbohydrates') || allFoods[1];

      if (dinnerProtein) {
        itemsToCreate.push({
          dietMealId: meal.id,
          foodId: dinnerProtein.id,
          name: dinnerProtein.name,
          quantity: 1.2,
          unit: dinnerProtein.servingUnit,
          calories: Math.round(dinnerProtein.calories * 1.2),
          protein: Math.round(dinnerProtein.protein * 1.2),
          carbs: Math.round(dinnerProtein.carbs * 1.2),
          fat: Math.round(dinnerProtein.fat * 1.2),
        });
      }
      if (lightCarb) {
        itemsToCreate.push({
          dietMealId: meal.id,
          foodId: lightCarb.id,
          name: lightCarb.name,
          quantity: 1,
          unit: lightCarb.servingUnit,
          calories: lightCarb.calories,
          protein: lightCarb.protein,
          carbs: lightCarb.carbs,
          fat: lightCarb.fat,
        });
      }
      if (dinnerVeg) {
        itemsToCreate.push({
          dietMealId: meal.id,
          foodId: dinnerVeg.id,
          name: dinnerVeg.name,
          quantity: 1.5,
          unit: dinnerVeg.servingUnit,
          calories: Math.round(dinnerVeg.calories * 1.5),
          protein: Math.round(dinnerVeg.protein * 1.5),
          carbs: Math.round(dinnerVeg.carbs * 1.5),
          fat: Math.round(dinnerVeg.fat * 1.5),
        });
      }
    }

    if (itemsToCreate.length > 0) {
      await prisma.dietMealItem.createMany({ data: itemsToCreate });
    }
  }

  return getActiveDietPlan(userId);
}

function fruitFoodCals(fruit: any) {
  return fruit.calories || 75;
}

export async function getActiveDietPlan(userId: string) {
  return prisma.dietPlan.findFirst({
    where: { userId, isActive: true },
    include: {
      meals: {
        include: {
          items: true,
        },
      },
    },
  });
}

// -------------------------------------------------------------
// FOOD REPLACEMENT / ALTERNATIVES ENGINE
// -------------------------------------------------------------
export async function getFoodAlternatives(
  dietMealItemId: string,
  userId: string
): Promise<FoodAlternative[]> {
  const item = await prisma.dietMealItem.findUnique({
    where: { id: dietMealItemId },
  });

  if (!item) {
    throw new Error('Diet meal item not found');
  }

  const profile = await prisma.userProfile.findUnique({ where: { userId } });
  const isVeg = profile?.dietaryPreference === 'vegetarian' || profile?.dietaryPreference === 'vegan';
  const isVegan = profile?.dietaryPreference === 'vegan';
  const allergiesList = (profile?.allergies || '').toLowerCase().split(',').map((a) => a.trim()).filter(Boolean);

  // Fetch foods from the same or compatible category
  let candidateFoods = await prisma.food.findMany();

  // Filter candidates
  candidateFoods = candidateFoods.filter((f) => {
    if (f.name.toLowerCase() === item.name.toLowerCase()) return false;
    if (isVegan && !f.isVegan) return false;
    if (isVeg && !f.isVegetarian) return false;
    if (f.allergens && allergiesList.some((al) => al !== 'none' && f.allergens?.toLowerCase().includes(al))) {
      return false;
    }
    return true;
  });

  const alternatives: FoodAlternative[] = [];

  for (const candidate of candidateFoods) {
    // Determine multiplier to match either protein or calories
    let multiplier = 1.0;
    if (item.protein > 5 && candidate.protein > 2) {
      // Protein-matched food
      multiplier = item.protein / candidate.protein;
    } else if (item.calories > 50 && candidate.calories > 10) {
      // Calorie-matched
      multiplier = item.calories / candidate.calories;
    }

    // Clamp multiplier to realistic portion
    multiplier = Math.max(0.3, Math.min(3.0, multiplier));

    const estCals = Math.round(candidate.calories * multiplier);
    const estProt = Math.round(candidate.protein * multiplier * 10) / 10;
    const estCarbs = Math.round(candidate.carbs * multiplier * 10) / 10;
    const estFat = Math.round(candidate.fat * multiplier * 10) / 10;

    // Check if calories are within +/- 35%
    const calDiff = Math.abs(estCals - item.calories);
    if (calDiff <= item.calories * 0.4 || Math.abs(estProt - item.protein) <= 8) {
      alternatives.push({
        foodId: candidate.id,
        name: candidate.name,
        quantity: Math.round(candidate.servingSize * multiplier * 10) / 10,
        unit: candidate.servingUnit,
        calories: estCals,
        protein: estProt,
        carbs: estCarbs,
        fat: estFat,
        fiber: Math.round(candidate.fiber * multiplier * 10) / 10,
        reason:
          Math.abs(estProt - item.protein) <= 3
            ? `Exact protein match (~${estProt}g protein)`
            : `Balanced macro profile (~${estCals} kcal)`,
      });
    }

    if (alternatives.length >= 6) break;
  }

  return alternatives;
}

export async function replaceDietMealItem(
  dietMealItemId: string,
  alternative: {
    foodId?: string;
    name: string;
    quantity: number;
    unit: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }
) {
  const updatedItem = await prisma.dietMealItem.update({
    where: { id: dietMealItemId },
    data: {
      foodId: alternative.foodId,
      name: alternative.name,
      quantity: alternative.quantity,
      unit: alternative.unit,
      calories: alternative.calories,
      protein: alternative.protein,
      carbs: alternative.carbs,
      fat: alternative.fat,
    },
  });

  // Recalculate parent meal totals
  const allMealItems = await prisma.dietMealItem.findMany({
    where: { dietMealId: updatedItem.dietMealId },
  });

  const totalCalories = allMealItems.reduce((acc, curr) => acc + curr.calories, 0);
  const totalProtein = allMealItems.reduce((acc, curr) => acc + curr.protein, 0);
  const totalCarbs = allMealItems.reduce((acc, curr) => acc + curr.carbs, 0);
  const totalFat = allMealItems.reduce((acc, curr) => acc + curr.fat, 0);

  await prisma.dietMeal.update({
    where: { id: updatedItem.dietMealId },
    data: {
      totalCalories,
      totalProtein,
      totalCarbs,
      totalFat,
    },
  });

  return updatedItem;
}
