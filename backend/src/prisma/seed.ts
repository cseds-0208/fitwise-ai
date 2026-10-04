import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export const GLOBAL_FOODS = [
  // --- PROTEINS ---
  {
    name: 'Chicken Breast (Boneless, Skinless)',
    servingSize: 100,
    servingUnit: 'g',
    calories: 165,
    protein: 31.0,
    carbs: 0.0,
    fat: 3.6,
    fiber: 0.0,
    category: 'protein',
    cuisine: 'global',
    isVegetarian: false,
    isVegan: false,
    allergens: null,
  },
  {
    name: 'Large Whole Egg',
    servingSize: 1,
    servingUnit: 'egg (50g)',
    calories: 72,
    protein: 6.3,
    carbs: 0.4,
    fat: 4.8,
    fiber: 0.0,
    category: 'protein',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: false,
    allergens: 'eggs',
  },
  {
    name: 'Egg White (Large)',
    servingSize: 1,
    servingUnit: 'egg white (33g)',
    calories: 17,
    protein: 3.6,
    carbs: 0.2,
    fat: 0.1,
    fiber: 0.0,
    category: 'protein',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: false,
    allergens: 'eggs',
  },
  {
    name: 'Atlantic Salmon Fillet (Grilled)',
    servingSize: 100,
    servingUnit: 'g',
    calories: 206,
    protein: 22.0,
    carbs: 0.0,
    fat: 12.3,
    fiber: 0.0,
    category: 'protein',
    cuisine: 'mediterranean',
    isVegetarian: false,
    isVegan: false,
    allergens: 'fish',
  },
  {
    name: 'Canned Tuna in Water',
    servingSize: 100,
    servingUnit: 'g',
    calories: 116,
    protein: 26.0,
    carbs: 0.0,
    fat: 1.0,
    fiber: 0.0,
    category: 'protein',
    cuisine: 'global',
    isVegetarian: false,
    isVegan: false,
    allergens: 'fish',
  },
  {
    name: 'Lean Ground Beef (95/5)',
    servingSize: 100,
    servingUnit: 'g',
    calories: 137,
    protein: 21.4,
    carbs: 0.0,
    fat: 5.0,
    fiber: 0.0,
    category: 'protein',
    cuisine: 'american',
    isVegetarian: false,
    isVegan: false,
    allergens: null,
  },
  {
    name: 'Turkey Breast (Sliced)',
    servingSize: 100,
    servingUnit: 'g',
    calories: 104,
    protein: 24.0,
    carbs: 1.0,
    fat: 0.5,
    fiber: 0.0,
    category: 'protein',
    cuisine: 'american',
    isVegetarian: false,
    isVegan: false,
    allergens: null,
  },
  {
    name: 'Whey Protein Isolate Powder',
    servingSize: 30,
    servingUnit: 'scoop (30g)',
    calories: 115,
    protein: 25.0,
    carbs: 1.5,
    fat: 0.8,
    fiber: 0.0,
    category: 'protein',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: false,
    allergens: 'dairy',
  },
  {
    name: 'Non-Fat Plain Greek Yogurt',
    servingSize: 150,
    servingUnit: 'cup (150g)',
    calories: 88,
    protein: 15.0,
    carbs: 5.4,
    fat: 0.4,
    fiber: 0.0,
    category: 'dairy',
    cuisine: 'mediterranean',
    isVegetarian: true,
    isVegan: false,
    allergens: 'dairy',
  },
  {
    name: 'Paneer (Indian Cottage Cheese)',
    servingSize: 100,
    servingUnit: 'g',
    calories: 265,
    protein: 18.3,
    carbs: 3.4,
    fat: 20.8,
    fiber: 0.0,
    category: 'protein',
    cuisine: 'indian',
    isVegetarian: true,
    isVegan: false,
    allergens: 'dairy',
  },
  {
    name: 'Firm Tofu (Raw)',
    servingSize: 100,
    servingUnit: 'g',
    calories: 83,
    protein: 10.0,
    carbs: 1.9,
    fat: 5.3,
    fiber: 1.0,
    category: 'protein',
    cuisine: 'asian',
    isVegetarian: true,
    isVegan: true,
    allergens: 'soy',
  },
  {
    name: 'Tempeh (Organic)',
    servingSize: 100,
    servingUnit: 'g',
    calories: 192,
    protein: 20.3,
    carbs: 7.6,
    fat: 10.8,
    fiber: 4.8,
    category: 'protein',
    cuisine: 'asian',
    isVegetarian: true,
    isVegan: true,
    allergens: 'soy',
  },
  {
    name: 'Soya Chunks (Nutrela, Dry)',
    servingSize: 50,
    servingUnit: 'g dry',
    calories: 172,
    protein: 26.0,
    carbs: 16.5,
    fat: 0.25,
    fiber: 6.5,
    category: 'protein',
    cuisine: 'indian',
    isVegetarian: true,
    isVegan: true,
    allergens: 'soy',
  },
  {
    name: 'Yellow Moong Dal (Cooked)',
    servingSize: 150,
    servingUnit: 'bowl (150g)',
    calories: 157,
    protein: 10.5,
    carbs: 27.0,
    fat: 0.6,
    fiber: 7.5,
    category: 'protein',
    cuisine: 'indian',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Boiled Chickpeas (Chana)',
    servingSize: 150,
    servingUnit: 'cup (150g)',
    calories: 246,
    protein: 13.5,
    carbs: 40.5,
    fat: 3.8,
    fiber: 11.2,
    category: 'protein',
    cuisine: 'mediterranean',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Black Beans (Cooked)',
    servingSize: 150,
    servingUnit: 'cup (150g)',
    calories: 200,
    protein: 13.4,
    carbs: 36.6,
    fat: 0.8,
    fiber: 13.5,
    category: 'protein',
    cuisine: 'mexican',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Red Kidney Beans / Rajma (Cooked)',
    servingSize: 150,
    servingUnit: 'cup (150g)',
    calories: 190,
    protein: 13.0,
    carbs: 34.0,
    fat: 0.8,
    fiber: 11.0,
    category: 'protein',
    cuisine: 'indian',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Edamame (Boiled in Pods)',
    servingSize: 100,
    servingUnit: 'g',
    calories: 121,
    protein: 11.9,
    carbs: 8.9,
    fat: 5.2,
    fiber: 5.2,
    category: 'protein',
    cuisine: 'asian',
    isVegetarian: true,
    isVegan: true,
    allergens: 'soy',
  },
  {
    name: 'Low-Fat Cottage Cheese',
    servingSize: 100,
    servingUnit: 'g',
    calories: 84,
    protein: 11.0,
    carbs: 4.3,
    fat: 2.3,
    fiber: 0.0,
    category: 'dairy',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: false,
    allergens: 'dairy',
  },
  {
    name: 'Shrimp (Cooked, Steamed)',
    servingSize: 100,
    servingUnit: 'g',
    calories: 99,
    protein: 24.0,
    carbs: 0.2,
    fat: 0.3,
    fiber: 0.0,
    category: 'protein',
    cuisine: 'global',
    isVegetarian: false,
    isVegan: false,
    allergens: 'shellfish',
  },

  // --- CARBOHYDRATES ---
  {
    name: 'White Basmati Rice (Cooked)',
    servingSize: 150,
    servingUnit: 'cup (150g)',
    calories: 195,
    protein: 4.2,
    carbs: 43.5,
    fat: 0.4,
    fiber: 0.6,
    category: 'carbohydrates',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Brown Rice (Cooked)',
    servingSize: 150,
    servingUnit: 'cup (150g)',
    calories: 168,
    protein: 3.8,
    carbs: 35.2,
    fat: 1.4,
    fiber: 2.7,
    category: 'carbohydrates',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Rolled Oats (Dry)',
    servingSize: 40,
    servingUnit: 'g (approx 1/2 cup)',
    calories: 152,
    protein: 5.3,
    carbs: 27.0,
    fat: 2.6,
    fiber: 4.0,
    category: 'carbohydrates',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: 'gluten',
  },
  {
    name: 'Sweet Potato (Baked)',
    servingSize: 150,
    servingUnit: 'medium (150g)',
    calories: 135,
    protein: 3.0,
    carbs: 31.5,
    fat: 0.2,
    fiber: 4.5,
    category: 'carbohydrates',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Boiled Potato (Skin On)',
    servingSize: 150,
    servingUnit: 'medium (150g)',
    calories: 130,
    protein: 3.0,
    carbs: 29.5,
    fat: 0.2,
    fiber: 3.0,
    category: 'carbohydrates',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Whole Wheat Roti / Chapati',
    servingSize: 1,
    servingUnit: 'roti (40g)',
    calories: 104,
    protein: 3.2,
    carbs: 21.0,
    fat: 0.8,
    fiber: 3.1,
    category: 'carbohydrates',
    cuisine: 'indian',
    isVegetarian: true,
    isVegan: true,
    allergens: 'gluten',
  },
  {
    name: 'Whole Wheat Bread Slice',
    servingSize: 1,
    servingUnit: 'slice (38g)',
    calories: 82,
    protein: 4.0,
    carbs: 14.5,
    fat: 1.1,
    fiber: 2.0,
    category: 'carbohydrates',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: 'gluten',
  },
  {
    name: 'Quinoa (Cooked)',
    servingSize: 150,
    servingUnit: 'cup (150g)',
    calories: 180,
    protein: 6.6,
    carbs: 32.0,
    fat: 2.9,
    fiber: 4.2,
    category: 'carbohydrates',
    cuisine: 'mediterranean',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Whole Wheat Pasta (Cooked)',
    servingSize: 140,
    servingUnit: 'cup (140g)',
    calories: 174,
    protein: 7.5,
    carbs: 37.0,
    fat: 0.8,
    fiber: 4.5,
    category: 'carbohydrates',
    cuisine: 'italian',
    isVegetarian: true,
    isVegan: true,
    allergens: 'gluten',
  },
  {
    name: 'Corn Tortilla',
    servingSize: 1,
    servingUnit: 'tortilla (28g)',
    calories: 52,
    protein: 1.4,
    carbs: 10.7,
    fat: 0.7,
    fiber: 1.5,
    category: 'carbohydrates',
    cuisine: 'mexican',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },

  // --- HEALTHY FATS & OILS ---
  {
    name: 'Extra Virgin Olive Oil',
    servingSize: 14,
    servingUnit: 'tbsp (14g)',
    calories: 119,
    protein: 0.0,
    carbs: 0.0,
    fat: 13.5,
    fiber: 0.0,
    category: 'healthy_fats',
    cuisine: 'mediterranean',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Pure Desi Ghee (Clarified Butter)',
    servingSize: 14,
    servingUnit: 'tbsp (14g)',
    calories: 123,
    protein: 0.0,
    carbs: 0.0,
    fat: 14.0,
    fiber: 0.0,
    category: 'healthy_fats',
    cuisine: 'indian',
    isVegetarian: true,
    isVegan: false,
    allergens: 'dairy',
  },
  {
    name: 'Raw Almonds',
    servingSize: 28,
    servingUnit: 'handful (28g / ~23 nuts)',
    calories: 164,
    protein: 6.0,
    carbs: 6.1,
    fat: 14.2,
    fiber: 3.5,
    category: 'healthy_fats',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: 'nuts',
  },
  {
    name: 'Raw Walnuts',
    servingSize: 28,
    servingUnit: 'handful (28g / ~14 halves)',
    calories: 185,
    protein: 4.3,
    carbs: 3.9,
    fat: 18.5,
    fiber: 1.9,
    category: 'healthy_fats',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: 'nuts',
  },
  {
    name: 'Natural Peanut Butter (No Added Sugar)',
    servingSize: 32,
    servingUnit: '2 tbsp (32g)',
    calories: 188,
    protein: 8.0,
    carbs: 6.0,
    fat: 16.0,
    fiber: 2.0,
    category: 'healthy_fats',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: 'nuts',
  },
  {
    name: 'Fresh Hass Avocado',
    servingSize: 100,
    servingUnit: 'g (approx 1/2 avocado)',
    calories: 160,
    protein: 2.0,
    carbs: 8.5,
    fat: 14.7,
    fiber: 6.7,
    category: 'healthy_fats',
    cuisine: 'mexican',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Chia Seeds',
    servingSize: 15,
    servingUnit: 'tbsp (15g)',
    calories: 73,
    protein: 2.5,
    carbs: 6.3,
    fat: 4.6,
    fiber: 5.1,
    category: 'healthy_fats',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Dark Chocolate (85% Cocoa)',
    servingSize: 30,
    servingUnit: 'squares (30g)',
    calories: 175,
    protein: 2.6,
    carbs: 11.2,
    fat: 13.8,
    fiber: 3.8,
    category: 'healthy_fats',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },

  // --- VEGETABLES ---
  {
    name: 'Steamed Broccoli',
    servingSize: 100,
    servingUnit: 'cup (100g)',
    calories: 35,
    protein: 2.8,
    carbs: 7.2,
    fat: 0.4,
    fiber: 2.6,
    category: 'vegetables',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Baby Spinach (Raw)',
    servingSize: 100,
    servingUnit: 'g (large bowl)',
    calories: 23,
    protein: 2.9,
    carbs: 3.6,
    fat: 0.4,
    fiber: 2.2,
    category: 'vegetables',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Fresh Cucumber (Sliced)',
    servingSize: 100,
    servingUnit: 'g',
    calories: 15,
    protein: 0.7,
    carbs: 3.6,
    fat: 0.1,
    fiber: 0.5,
    category: 'vegetables',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Red Bell Pepper (Chopped)',
    servingSize: 100,
    servingUnit: 'g',
    calories: 31,
    protein: 1.0,
    carbs: 6.0,
    fat: 0.3,
    fiber: 2.1,
    category: 'vegetables',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Raw Carrots',
    servingSize: 100,
    servingUnit: 'medium carrot (100g)',
    calories: 41,
    protein: 0.9,
    carbs: 9.6,
    fat: 0.2,
    fiber: 2.8,
    category: 'vegetables',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Cauliflower (Steamed)',
    servingSize: 100,
    servingUnit: 'g',
    calories: 25,
    protein: 1.9,
    carbs: 5.0,
    fat: 0.3,
    fiber: 2.0,
    category: 'vegetables',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Button Mushrooms (Sautéed)',
    servingSize: 100,
    servingUnit: 'g',
    calories: 28,
    protein: 3.1,
    carbs: 3.3,
    fat: 0.5,
    fiber: 1.0,
    category: 'vegetables',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Tomatoes (Fresh)',
    servingSize: 100,
    servingUnit: 'medium tomato (100g)',
    calories: 18,
    protein: 0.9,
    carbs: 3.9,
    fat: 0.2,
    fiber: 1.2,
    category: 'vegetables',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Green Asparagus',
    servingSize: 100,
    servingUnit: 'g',
    calories: 20,
    protein: 2.2,
    carbs: 3.9,
    fat: 0.1,
    fiber: 2.1,
    category: 'vegetables',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },

  // --- FRUITS ---
  {
    name: 'Fresh Banana',
    servingSize: 118,
    servingUnit: 'medium banana (118g)',
    calories: 105,
    protein: 1.3,
    carbs: 27.0,
    fat: 0.3,
    fiber: 3.1,
    category: 'fruits',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Red Apple (With Skin)',
    servingSize: 150,
    servingUnit: 'medium apple (150g)',
    calories: 78,
    protein: 0.4,
    carbs: 20.7,
    fat: 0.3,
    fiber: 3.6,
    category: 'fruits',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Fresh Blueberries',
    servingSize: 100,
    servingUnit: 'cup (100g)',
    calories: 57,
    protein: 0.7,
    carbs: 14.5,
    fat: 0.3,
    fiber: 2.4,
    category: 'fruits',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Strawberries',
    servingSize: 100,
    servingUnit: 'cup (100g)',
    calories: 32,
    protein: 0.7,
    carbs: 7.7,
    fat: 0.3,
    fiber: 2.0,
    category: 'fruits',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Navel Orange',
    servingSize: 140,
    servingUnit: 'medium orange (140g)',
    calories: 69,
    protein: 1.3,
    carbs: 17.6,
    fat: 0.2,
    fiber: 3.1,
    category: 'fruits',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Watermelon Cubes',
    servingSize: 150,
    servingUnit: 'bowl (150g)',
    calories: 45,
    protein: 0.9,
    carbs: 11.5,
    fat: 0.2,
    fiber: 0.6,
    category: 'fruits',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },

  // --- COMMON CRAVINGS & PREPARED FOODS ---
  {
    name: 'Pepperoni Pizza Slice',
    servingSize: 1,
    servingUnit: 'slice (107g)',
    calories: 290,
    protein: 12.0,
    carbs: 32.0,
    fat: 12.0,
    fiber: 1.5,
    category: 'snacks_sweets',
    cuisine: 'italian',
    isVegetarian: false,
    isVegan: false,
    allergens: 'dairy, gluten',
  },
  {
    name: 'Cheese Pizza Slice (Thin Crust)',
    servingSize: 1,
    servingUnit: 'slice (100g)',
    calories: 250,
    protein: 11.0,
    carbs: 30.0,
    fat: 9.5,
    fiber: 1.5,
    category: 'snacks_sweets',
    cuisine: 'italian',
    isVegetarian: true,
    isVegan: false,
    allergens: 'dairy, gluten',
  },
  {
    name: 'Classic Cheeseburger',
    servingSize: 1,
    servingUnit: 'burger (220g)',
    calories: 535,
    protein: 30.0,
    carbs: 40.0,
    fat: 28.0,
    fiber: 2.0,
    category: 'prepared_meals',
    cuisine: 'american',
    isVegetarian: false,
    isVegan: false,
    allergens: 'dairy, gluten',
  },
  {
    name: 'Crispy French Fries (Medium)',
    servingSize: 117,
    servingUnit: 'medium order (117g)',
    calories: 365,
    protein: 4.0,
    carbs: 48.0,
    fat: 17.0,
    fiber: 4.0,
    category: 'snacks_sweets',
    cuisine: 'american',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Milk Chocolate Bar',
    servingSize: 40,
    servingUnit: 'bar (40g)',
    calories: 215,
    protein: 3.0,
    carbs: 24.0,
    fat: 12.0,
    fiber: 1.0,
    category: 'snacks_sweets',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: false,
    allergens: 'dairy',
  },
  {
    name: 'Vanilla Ice Cream',
    servingSize: 100,
    servingUnit: 'scoop (100g)',
    calories: 207,
    protein: 3.5,
    carbs: 24.0,
    fat: 11.0,
    fiber: 0.5,
    category: 'snacks_sweets',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: false,
    allergens: 'dairy',
  },
  {
    name: 'Salted Potato Chips',
    servingSize: 30,
    servingUnit: 'small bag (30g)',
    calories: 160,
    protein: 2.0,
    carbs: 15.0,
    fat: 10.0,
    fiber: 1.0,
    category: 'snacks_sweets',
    cuisine: 'global',
    isVegetarian: true,
    isVegan: true,
    allergens: null,
  },
  {
    name: 'Glazed Ring Doughnut',
    servingSize: 1,
    servingUnit: 'doughnut (60g)',
    calories: 260,
    protein: 3.0,
    carbs: 31.0,
    fat: 14.0,
    fiber: 0.8,
    category: 'snacks_sweets',
    cuisine: 'american',
    isVegetarian: true,
    isVegan: false,
    allergens: 'gluten, dairy',
  },
  {
    name: 'Chocolate Chip Cookie',
    servingSize: 1,
    servingUnit: 'cookie (35g)',
    calories: 170,
    protein: 2.0,
    carbs: 22.0,
    fat: 8.5,
    fiber: 0.8,
    category: 'snacks_sweets',
    cuisine: 'american',
    isVegetarian: true,
    isVegan: false,
    allergens: 'gluten, dairy, eggs',
  },
  {
    name: 'Chicken Biryani (Restaurant Style)',
    servingSize: 350,
    servingUnit: 'plate (350g)',
    calories: 520,
    protein: 28.0,
    carbs: 58.0,
    fat: 18.0,
    fiber: 3.0,
    category: 'prepared_meals',
    cuisine: 'indian',
    isVegetarian: false,
    isVegan: false,
    allergens: 'dairy',
  },
  {
    name: 'Paneer Butter Masala (Curry)',
    servingSize: 200,
    servingUnit: 'bowl (200g)',
    calories: 380,
    protein: 14.0,
    carbs: 16.0,
    fat: 28.0,
    fiber: 2.5,
    category: 'prepared_meals',
    cuisine: 'indian',
    isVegetarian: true,
    isVegan: false,
    allergens: 'dairy',
  },
  {
    name: 'Grilled Chicken Caesar Salad',
    servingSize: 300,
    servingUnit: 'bowl (300g)',
    calories: 360,
    protein: 32.0,
    carbs: 12.0,
    fat: 20.0,
    fiber: 3.5,
    category: 'prepared_meals',
    cuisine: 'mediterranean',
    isVegetarian: false,
    isVegan: false,
    allergens: 'dairy, eggs',
  },
  {
    name: 'Vegetable Burrito (With Rice & Beans)',
    servingSize: 300,
    servingUnit: 'burrito (300g)',
    calories: 460,
    protein: 15.0,
    carbs: 68.0,
    fat: 14.0,
    fiber: 9.0,
    category: 'prepared_meals',
    cuisine: 'mexican',
    isVegetarian: true,
    isVegan: true,
    allergens: 'gluten',
  },
  {
    name: 'Falafel with Hummus & Pita',
    servingSize: 250,
    servingUnit: 'serving (250g)',
    calories: 440,
    protein: 16.0,
    carbs: 54.0,
    fat: 18.0,
    fiber: 8.5,
    category: 'prepared_meals',
    cuisine: 'mediterranean',
    isVegetarian: true,
    isVegan: true,
    allergens: 'gluten, sesame',
  },
];

async function main() {
  console.log('🥗 Seeding FitWise AI Global Food Database...');

  // 1. Seed Foods
  for (const food of GLOBAL_FOODS) {
    const existing = await prisma.food.findFirst({
      where: { name: food.name },
    });
    if (!existing) {
      await prisma.food.create({ data: food });
    }
  }
  const totalFoods = await prisma.food.count();
  console.log(`✓ FitWise Food Database ready with ${totalFoods} items.`);

  // 2. Seed Demo User ("Alex Rivera")
  const demoEmail = 'demo@fitwise.ai';
  let demoUser = await prisma.user.findUnique({
    where: { email: demoEmail },
  });

  if (!demoUser) {
    const passwordHash = await bcrypt.hash('FitWise123!', 10);
    demoUser = await prisma.user.create({
      data: {
        email: demoEmail,
        name: 'Alex Rivera',
        passwordHash,
      },
    });

    // Profile: 25yo, 75kg, 178cm, Male, Moderately Active, Muscle Gain, Non-Veg, Mediterranean
    await prisma.userProfile.create({
      data: {
        userId: demoUser.id,
        age: 25,
        heightCm: 178,
        weightKg: 75.0,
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
        isOnboarded: true,
      },
    });

    // Nutrition Target calculated:
    // BMR = 10*75 + 6.25*178 - 5*25 + 5 = 750 + 1112.5 - 125 + 5 = 1742.5 -> ~1743 kcal
    // TDEE = 1743 * 1.55 = 2701 kcal
    // Muscle gain (+250 kcal) = 2950 kcal
    // Protein: 2.0g/kg = 150g (600 kcal)
    // Fat: 27% = 88g (792 kcal)
    // Carbs: (2950 - 600 - 792)/4 = 389g
    // Water: 75 * 35ml + 500ml = 3125ml -> 12 glasses
    await prisma.nutritionTarget.create({
      data: {
        userId: demoUser.id,
        dailyCalories: 2650,
        dailyProteinGrams: 160,
        dailyCarbsGrams: 320,
        dailyFatGrams: 80,
        dailyWaterGlasses: 11,
        bmr: 1743,
        tdee: 2701,
      },
    });

    // Today's date in YYYY-MM-DD
    const todayStr = new Date().toISOString().split('T')[0];

    // Water Log
    await prisma.waterLog.create({
      data: {
        userId: demoUser.id,
        date: todayStr,
        glasses: 7,
      },
    });

    // Seed Sample Meal Logs for today: Breakfast, Morning Snack, Lunch
    const eggs = await prisma.food.findFirst({ where: { name: { contains: 'Whole Egg' } } });
    const oats = await prisma.food.findFirst({ where: { name: { contains: 'Rolled Oats' } } });
    const chicken = await prisma.food.findFirst({ where: { name: { contains: 'Chicken Breast' } } });
    const rice = await prisma.food.findFirst({ where: { name: { contains: 'Basmati Rice' } } });
    const greekYogurt = await prisma.food.findFirst({ where: { name: { contains: 'Greek Yogurt' } } });
    const banana = await prisma.food.findFirst({ where: { name: { contains: 'Banana' } } });
    const almonds = await prisma.food.findFirst({ where: { name: { contains: 'Almonds' } } });

    // Breakfast: 3 Eggs + 1 serving Rolled Oats + 1 Banana
    const breakfastLog = await prisma.mealLog.create({
      data: {
        userId: demoUser.id,
        date: todayStr,
        mealType: 'breakfast',
        notes: 'Pre-workout energizing breakfast',
      },
    });

    if (eggs) {
      await prisma.mealLogItem.create({
        data: {
          mealLogId: breakfastLog.id,
          foodId: eggs.id,
          foodName: eggs.name,
          servingQuantity: 3,
          servingUnit: eggs.servingUnit,
          calories: eggs.calories * 3,
          protein: eggs.protein * 3,
          carbs: eggs.carbs * 3,
          fat: eggs.fat * 3,
          fiber: eggs.fiber * 3,
        },
      });
    }

    if (oats) {
      await prisma.mealLogItem.create({
        data: {
          mealLogId: breakfastLog.id,
          foodId: oats.id,
          foodName: oats.name,
          servingQuantity: 1.5,
          servingUnit: oats.servingUnit,
          calories: Math.round(oats.calories * 1.5),
          protein: Math.round(oats.protein * 1.5),
          carbs: Math.round(oats.carbs * 1.5),
          fat: Math.round(oats.fat * 1.5),
          fiber: Math.round(oats.fiber * 1.5),
        },
      });
    }

    if (banana) {
      await prisma.mealLogItem.create({
        data: {
          mealLogId: breakfastLog.id,
          foodId: banana.id,
          foodName: banana.name,
          servingQuantity: 1,
          servingUnit: banana.servingUnit,
          calories: banana.calories,
          protein: banana.protein,
          carbs: banana.carbs,
          fat: banana.fat,
          fiber: banana.fiber,
        },
      });
    }

    // Morning Snack: Greek Yogurt + Almonds
    const snackLog = await prisma.mealLog.create({
      data: {
        userId: demoUser.id,
        date: todayStr,
        mealType: 'morning_snack',
      },
    });

    if (greekYogurt) {
      await prisma.mealLogItem.create({
        data: {
          mealLogId: snackLog.id,
          foodId: greekYogurt.id,
          foodName: greekYogurt.name,
          servingQuantity: 1.5,
          servingUnit: greekYogurt.servingUnit,
          calories: Math.round(greekYogurt.calories * 1.5),
          protein: Math.round(greekYogurt.protein * 1.5),
          carbs: Math.round(greekYogurt.carbs * 1.5),
          fat: Math.round(greekYogurt.fat * 1.5),
          fiber: 0,
        },
      });
    }

    if (almonds) {
      await prisma.mealLogItem.create({
        data: {
          mealLogId: snackLog.id,
          foodId: almonds.id,
          foodName: almonds.name,
          servingQuantity: 1,
          servingUnit: almonds.servingUnit,
          calories: almonds.calories,
          protein: almonds.protein,
          carbs: almonds.carbs,
          fat: almonds.fat,
          fiber: almonds.fiber,
        },
      });
    }

    // Lunch: 200g Chicken Breast + 1.5 cup Rice + Steamed Broccoli
    const lunchLog = await prisma.mealLog.create({
      data: {
        userId: demoUser.id,
        date: todayStr,
        mealType: 'lunch',
      },
    });

    if (chicken) {
      await prisma.mealLogItem.create({
        data: {
          mealLogId: lunchLog.id,
          foodId: chicken.id,
          foodName: chicken.name,
          servingQuantity: 2.0, // 200g
          servingUnit: 'g (200g total)',
          calories: chicken.calories * 2,
          protein: chicken.protein * 2,
          carbs: chicken.carbs * 2,
          fat: chicken.fat * 2,
          fiber: 0,
        },
      });
    }

    if (rice) {
      await prisma.mealLogItem.create({
        data: {
          mealLogId: lunchLog.id,
          foodId: rice.id,
          foodName: rice.name,
          servingQuantity: 1.5,
          servingUnit: rice.servingUnit,
          calories: Math.round(rice.calories * 1.5),
          protein: Math.round(rice.protein * 1.5),
          carbs: Math.round(rice.carbs * 1.5),
          fat: Math.round(rice.fat * 1.5),
          fiber: 1,
        },
      });
    }

    // Seed Sample Diet Plan
    const dietPlan = await prisma.dietPlan.create({
      data: {
        userId: demoUser.id,
        title: 'Lean Muscle Hypertrophy Plan (Mediterranean)',
        targetCalories: 2650,
        targetProtein: 160,
        targetCarbs: 320,
        targetFat: 80,
        isActive: true,
      },
    });

    const bMeal = await prisma.dietMeal.create({
      data: {
        dietPlanId: dietPlan.id,
        mealType: 'breakfast',
        title: 'High Protein Oats & Scrambled Eggs',
        totalCalories: 550,
        totalProtein: 35,
        totalCarbs: 65,
        totalFat: 15,
      },
    });

    await prisma.dietMealItem.createMany({
      data: [
        { dietMealId: bMeal.id, name: 'Large Whole Egg (Scrambled)', quantity: 3, unit: 'eggs', calories: 216, protein: 19, carbs: 1.2, fat: 14.4 },
        { dietMealId: bMeal.id, name: 'Rolled Oats with Honey', quantity: 60, unit: 'g', calories: 228, protein: 8, carbs: 41, fat: 4 },
        { dietMealId: bMeal.id, name: 'Fresh Banana', quantity: 1, unit: 'piece', calories: 105, protein: 1.3, carbs: 27, fat: 0.3 },
      ],
    });

    const mSnack = await prisma.dietMeal.create({
      data: {
        dietPlanId: dietPlan.id,
        mealType: 'morning_snack',
        title: 'Greek Yogurt & Mixed Almonds',
        totalCalories: 300,
        totalProtein: 22,
        totalCarbs: 15,
        totalFat: 16,
      },
    });

    await prisma.dietMealItem.createMany({
      data: [
        { dietMealId: mSnack.id, name: 'Non-Fat Greek Yogurt', quantity: 180, unit: 'g', calories: 106, protein: 18, carbs: 6.5, fat: 0.5 },
        { dietMealId: mSnack.id, name: 'Raw Almonds', quantity: 28, unit: 'g', calories: 164, protein: 6, carbs: 6.1, fat: 14.2 },
      ],
    });

    const lMeal = await prisma.dietMeal.create({
      data: {
        dietPlanId: dietPlan.id,
        mealType: 'lunch',
        title: 'Grilled Herb Chicken with Basmati Rice & Broccoli',
        totalCalories: 680,
        totalProtein: 55,
        totalCarbs: 75,
        totalFat: 16,
      },
    });

    await prisma.dietMealItem.createMany({
      data: [
        { dietMealId: lMeal.id, name: 'Chicken Breast (Grilled with Oregano)', quantity: 180, unit: 'g', calories: 297, protein: 55.8, carbs: 0, fat: 6.5 },
        { dietMealId: lMeal.id, name: 'Cooked Basmati Rice', quantity: 200, unit: 'g', calories: 260, protein: 5.6, carbs: 58, fat: 0.5 },
        { dietMealId: lMeal.id, name: 'Steamed Broccoli with Olive Oil', quantity: 150, unit: 'g', calories: 120, protein: 4.2, carbs: 10.8, fat: 6.0 },
      ],
    });

    const eSnack = await prisma.dietMeal.create({
      data: {
        dietPlanId: dietPlan.id,
        mealType: 'evening_snack',
        title: 'Pre-Workout Whey Shake with Crisp Apple',
        totalCalories: 280,
        totalProtein: 26,
        totalCarbs: 35,
        totalFat: 2,
      },
    });

    await prisma.dietMealItem.createMany({
      data: [
        { dietMealId: eSnack.id, name: 'Whey Protein Isolate', quantity: 1, unit: 'scoop (30g)', calories: 115, protein: 25, carbs: 1.5, fat: 0.8 },
        { dietMealId: eSnack.id, name: 'Fresh Red Apple', quantity: 1, unit: 'medium', calories: 78, protein: 0.4, carbs: 20.7, fat: 0.3 },
      ],
    });

    const dMeal = await prisma.dietMeal.create({
      data: {
        dietPlanId: dietPlan.id,
        mealType: 'dinner',
        title: 'Atlantic Baked Salmon with Sweet Potato & Asparagus',
        totalCalories: 640,
        totalProtein: 42,
        totalCarbs: 55,
        totalFat: 24,
      },
    });

    await prisma.dietMealItem.createMany({
      data: [
        { dietMealId: dMeal.id, name: 'Atlantic Salmon Fillet', quantity: 160, unit: 'g', calories: 330, protein: 35.2, carbs: 0, fat: 19.6 },
        { dietMealId: dMeal.id, name: 'Sweet Potato (Baked with pinch of sea salt)', quantity: 200, unit: 'g', calories: 180, protein: 4.0, carbs: 42, fat: 0.3 },
        { dietMealId: dMeal.id, name: 'Sautéed Green Asparagus', quantity: 150, unit: 'g', calories: 50, protein: 3.3, carbs: 5.8, fat: 1.5 },
      ],
    });

    // Seed Sample Workout Routine (Push / Pull / Legs / Upper 4-Day Split)
    const workoutPlan = await prisma.workoutPlan.create({
      data: {
        userId: demoUser.id,
        title: '4-Day Hypertrophy & Strength Split',
        goal: 'muscle_gain',
        daysPerWeek: 4,
        location: 'gym',
        isActive: true,
      },
    });

    const day1 = await prisma.workoutDay.create({
      data: {
        workoutPlanId: workoutPlan.id,
        dayNumber: 1,
        dayName: 'Day 1: Upper Body Push (Chest, Shoulders, Triceps)',
        targetMuscles: 'Chest, Front Deltoids, Triceps',
        isRestDay: false,
      },
    });

    await prisma.workoutExercise.createMany({
      data: [
        { workoutDayId: day1.id, name: 'Barbell Bench Press', muscleGroup: 'Chest', sets: 4, reps: '8-10', restSec: 90, difficulty: 'Intermediate', orderIndex: 1, notes: 'Warm up thoroughly. Control eccentric phase.' },
        { workoutDayId: day1.id, name: 'Incline Dumbbell Press', muscleGroup: 'Upper Chest', sets: 3, reps: '10-12', restSec: 75, difficulty: 'Intermediate', orderIndex: 2, notes: 'Set bench at 30 degrees.' },
        { workoutDayId: day1.id, name: 'Seated Overhead Dumbbell Press', muscleGroup: 'Shoulders', sets: 3, reps: '10-12', restSec: 60, difficulty: 'Intermediate', orderIndex: 3, notes: 'Keep core engaged, no arching.' },
        { workoutDayId: day1.id, name: 'Cable Lateral Raises', muscleGroup: 'Side Deltoids', sets: 4, reps: '12-15', restSec: 45, difficulty: 'Beginner', orderIndex: 4, notes: 'Slight bend in elbows, lead with elbows.' },
        { workoutDayId: day1.id, name: 'Tricep Rope Pushdowns', muscleGroup: 'Triceps', sets: 3, reps: '12-15', restSec: 45, difficulty: 'Beginner', orderIndex: 5, notes: 'Flare rope out at bottom of movement.' },
      ],
    });

    const day2 = await prisma.workoutDay.create({
      data: {
        workoutPlanId: workoutPlan.id,
        dayNumber: 2,
        dayName: 'Day 2: Upper Body Pull (Back, Rear Delts, Biceps)',
        targetMuscles: 'Lats, Rhomboids, Biceps',
        isRestDay: false,
      },
    });

    await prisma.workoutExercise.createMany({
      data: [
        { workoutDayId: day2.id, name: 'Lat Pulldown / Pull-Ups', muscleGroup: 'Lats', sets: 4, reps: '8-10', restSec: 90, difficulty: 'Intermediate', orderIndex: 1 },
        { workoutDayId: day2.id, name: 'Bent-Over Barbell Rows', muscleGroup: 'Mid Back', sets: 3, reps: '8-10', restSec: 75, difficulty: 'Intermediate', orderIndex: 2 },
        { workoutDayId: day2.id, name: 'Face Pulls with Cable', muscleGroup: 'Rear Delts', sets: 4, reps: '15', restSec: 45, difficulty: 'Beginner', orderIndex: 3 },
        { workoutDayId: day2.id, name: 'Incline Dumbbell Bicep Curls', muscleGroup: 'Biceps', sets: 3, reps: '10-12', restSec: 60, difficulty: 'Beginner', orderIndex: 4 },
      ],
    });

    const day3 = await prisma.workoutDay.create({
      data: {
        workoutPlanId: workoutPlan.id,
        dayNumber: 3,
        dayName: 'Day 3: Lower Body & Core (Quads, Hamstrings, Calves)',
        targetMuscles: 'Quadriceps, Hamstrings, Glutes, Abs',
        isRestDay: false,
      },
    });

    await prisma.workoutExercise.createMany({
      data: [
        { workoutDayId: day3.id, name: 'Barbell Back Squat', muscleGroup: 'Quadriceps', sets: 4, reps: '6-8', restSec: 120, difficulty: 'Advanced', orderIndex: 1 },
        { workoutDayId: day3.id, name: 'Romanian Deadlift (RDL)', muscleGroup: 'Hamstrings', sets: 3, reps: '8-10', restSec: 90, difficulty: 'Intermediate', orderIndex: 2 },
        { workoutDayId: day3.id, name: 'Bulgarian Split Squats', muscleGroup: 'Glutes/Quads', sets: 3, reps: '10 each', restSec: 60, difficulty: 'Intermediate', orderIndex: 3 },
        { workoutDayId: day3.id, name: 'Standing Calf Raises', muscleGroup: 'Calves', sets: 4, reps: '15', restSec: 45, difficulty: 'Beginner', orderIndex: 4 },
        { workoutDayId: day3.id, name: 'Hanging Leg Raises', muscleGroup: 'Core', sets: 3, reps: '12-15', restSec: 45, difficulty: 'Intermediate', orderIndex: 5 },
      ],
    });

    const day4 = await prisma.workoutDay.create({
      data: {
        workoutPlanId: workoutPlan.id,
        dayNumber: 4,
        dayName: 'Day 4: Full Body Functional & Arms',
        targetMuscles: 'Arms, Shoulders, Full Body Conditioning',
        isRestDay: false,
      },
    });

    await prisma.workoutExercise.createMany({
      data: [
        { workoutDayId: day4.id, name: 'Dumbbell Clean & Press', muscleGroup: 'Full Body', sets: 3, reps: '8', restSec: 90, difficulty: 'Intermediate', orderIndex: 1 },
        { workoutDayId: day4.id, name: 'Dips (Chest/Tricep)', muscleGroup: 'Triceps/Chest', sets: 3, reps: '10-12', restSec: 60, difficulty: 'Intermediate', orderIndex: 2 },
        { workoutDayId: day4.id, name: 'Hammer Curls', muscleGroup: 'Brachialis/Biceps', sets: 3, reps: '12', restSec: 45, difficulty: 'Beginner', orderIndex: 3 },
        { workoutDayId: day4.id, name: 'Plank Hold', muscleGroup: 'Core', sets: 3, reps: '60s', restSec: 45, difficulty: 'Beginner', orderIndex: 4 },
      ],
    });

    // Seed past 14 days of Progress & Workout Sessions for rich charts
    const today = new Date();
    for (let i = 13; i >= 0; i--) {
      const pastDate = new Date();
      pastDate.setDate(today.getDate() - i);
      const dateStr = pastDate.toISOString().split('T')[0];

      // Weight gradual healthy change: starting 74.2kg, trending up slightly to 75.0kg
      const weightNoise = Math.sin(i) * 0.2;
      const calculatedWeight = +(74.2 + (13 - i) * 0.06 + weightNoise).toFixed(1);

      await prisma.progressLog.create({
        data: {
          userId: demoUser.id,
          date: dateStr,
          weightKg: calculatedWeight,
          waistCm: 81.5,
          chestCm: 101.0,
          armsCm: 37.5,
          notes: i === 0 ? 'Feeling energized and strong!' : null,
        },
      });

      // Workout session on days (skip rest days: every 4th day)
      if (i % 3 !== 0) {
        await prisma.workoutSession.create({
          data: {
            userId: demoUser.id,
            date: dateStr,
            dayName: `Completed Workout Session (Day -${i})`,
            durationMin: 45,
            completedExercises: JSON.stringify(['Bench Press', 'Incline Press', 'Lateral Raises', 'Pushdowns']),
            completed: true,
            createdAt: pastDate,
          },
        });
      }
    }

    console.log('✓ Seeded Demo User: demo@fitwise.ai (Pass: FitWise123!) with full profile, targets, meals, workouts, and 14 days of charts data.');
  }

  console.log('✨ FitWise AI Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
