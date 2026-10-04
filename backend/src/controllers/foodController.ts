import { Request, Response } from 'express';
import { prisma } from '../prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

export async function getFoods(req: Request, res: Response): Promise<void> {
  try {
    const { search, category, cuisine, isVegetarian, isVegan } = req.query;

    const where: any = {};

    if (search && typeof search === 'string' && search.trim()) {
      where.name = { contains: search.trim() };
    }

    if (category && typeof category === 'string' && category !== 'all') {
      where.category = category;
    }

    if (cuisine && typeof cuisine === 'string' && cuisine !== 'all') {
      where.cuisine = cuisine;
    }

    if (isVegetarian === 'true') {
      where.isVegetarian = true;
    }

    if (isVegan === 'true') {
      where.isVegan = true;
    }

    const foods = await prisma.food.findMany({
      where,
      orderBy: { name: 'asc' },
      take: 100,
    });

    res.json({ success: true, count: foods.length, foods });
  } catch (err: any) {
    console.error('Get foods error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error fetching foods.' });
  }
}

export async function getFoodById(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const food = await prisma.food.findUnique({ where: { id: String(id) } });

    if (!food) {
      res.status(404).json({ success: false, error: 'Food not found.' });
      return;
    }

    res.json({ success: true, food });
  } catch (err: any) {
    console.error('Get food by id error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error fetching food details.' });
  }
}

export async function createCustomFood(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    const {
      name,
      servingSize,
      servingUnit,
      calories,
      protein,
      carbs,
      fat,
      fiber,
      category,
      cuisine,
      isVegetarian,
      isVegan,
      allergens,
    } = req.body;

    if (!name || !calories || !protein) {
      res.status(400).json({
        success: false,
        error: 'Food name, calories, and protein are required.',
      });
      return;
    }

    const food = await prisma.food.create({
      data: {
        name: name.trim(),
        servingSize: Number(servingSize) || 100,
        servingUnit: servingUnit || 'g',
        calories: Number(calories),
        protein: Number(protein),
        carbs: Number(carbs) || 0,
        fat: Number(fat) || 0,
        fiber: Number(fiber) || 0,
        category: category || 'carbohydrates',
        cuisine: cuisine || 'global',
        isVegetarian: Boolean(isVegetarian),
        isVegan: Boolean(isVegan),
        allergens: allergens || null,
        isCustom: true,
        createdById: userId,
      },
    });

    res.status(201).json({ success: true, food });
  } catch (err: any) {
    console.error('Create custom food error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error creating custom food.' });
  }
}

export async function getFoodMetadata(_req: Request, res: Response): Promise<void> {
  try {
    const categories = [
      { key: 'all', label: 'All Categories' },
      { key: 'protein', label: 'Protein Sources' },
      { key: 'carbohydrates', label: 'Complex Carbs' },
      { key: 'healthy_fats', label: 'Healthy Fats & Oils' },
      { key: 'vegetables', label: 'Vegetables & Greens' },
      { key: 'fruits', label: 'Fruits' },
      { key: 'dairy', label: 'Dairy & Alternatives' },
      { key: 'prepared_meals', label: 'Prepared Meals' },
      { key: 'snacks_sweets', label: 'Snacks & Cravings' },
    ];

    const cuisines = [
      { key: 'all', label: 'All Cuisines' },
      { key: 'global', label: 'Global' },
      { key: 'mediterranean', label: 'Mediterranean' },
      { key: 'indian', label: 'Indian' },
      { key: 'american', label: 'American' },
      { key: 'asian', label: 'Asian' },
      { key: 'mexican', label: 'Mexican' },
      { key: 'italian', label: 'Italian' },
    ];

    res.json({ success: true, categories, cuisines });
  } catch (err: any) {
    res.status(500).json({ success: false, error: 'Error fetching metadata.' });
  }
}
