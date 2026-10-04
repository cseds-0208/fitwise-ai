import {
  User,
  UserProfile,
  NutritionTarget,
  DailyNutritionResponse,
  FoodItem,
  DietPlan,
  FoodAlternative,
  WorkoutPlan,
  WorkoutStats,
  ParsedFoodItem,
  FoodGuardianAdvice,
  CravingAnalysis,
  TomorrowPlan,
  ProgressResponse,
} from '../types';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

function getAuthToken(): string | null {
  return localStorage.getItem('fitwise_token');
}

export function setAuthToken(token: string): void {
  localStorage.setItem('fitwise_token', token);
}

export function removeAuthToken(): void {
  localStorage.removeItem('fitwise_token');
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `HTTP error ${response.status}`);
  }

  return data;
}

export const api = {
  auth: {
    register: (body: { email: string; password: string; name: string }) =>
      request<{ success: boolean; token: string; user: User; profile: UserProfile | null; target: NutritionTarget | null }>(
        '/auth/register',
        { method: 'POST', body: JSON.stringify(body) }
      ),
    login: (body: { email: string; password: string }) =>
      request<{ success: boolean; token: string; user: User; profile: UserProfile | null; target: NutritionTarget | null }>(
        '/auth/login',
        { method: 'POST', body: JSON.stringify(body) }
      ),
    demoLogin: () =>
      request<{ success: boolean; token: string; user: User; profile: UserProfile | null; target: NutritionTarget | null }>(
        '/auth/demo-login',
        { method: 'POST' }
      ),
    me: () =>
      request<{ success: boolean; user: User; profile: UserProfile | null; target: NutritionTarget | null }>(
        '/auth/me'
      ),
  },

  profile: {
    submitOnboarding: (data: any) =>
      request<{ success: boolean; profile: UserProfile; target: NutritionTarget; dietPlan: DietPlan; workoutPlan: WorkoutPlan }>(
        '/profile/onboarding',
        { method: 'POST', body: JSON.stringify(data) }
      ),
    updateProfile: (data: any) =>
      request<{ success: boolean; profile: UserProfile; target: NutritionTarget }>(
        '/profile/update',
        { method: 'PUT', body: JSON.stringify(data) }
      ),
  },

  nutrition: {
    getDaily: (date?: string) =>
      request<DailyNutritionResponse>(`/meals/daily${date ? `?date=${date}` : ''}`),
    logWater: (change: number, date?: string) =>
      request<{ success: boolean; waterGlasses: number }>('/meals/water', {
        method: 'POST',
        body: JSON.stringify({ change, date }),
      }),
  },

  foods: {
    search: (params?: { search?: string; category?: string; cuisine?: string; isVegetarian?: boolean; isVegan?: boolean }) => {
      const query = new URLSearchParams();
      if (params?.search) query.append('search', params.search);
      if (params?.category) query.append('category', params.category);
      if (params?.cuisine) query.append('cuisine', params.cuisine);
      if (params?.isVegetarian) query.append('isVegetarian', 'true');
      if (params?.isVegan) query.append('isVegan', 'true');
      return request<{ success: boolean; count: number; foods: FoodItem[] }>(`/foods?${query.toString()}`);
    },
    getMetadata: () =>
      request<{ success: boolean; categories: Array<{ key: string; label: string }>; cuisines: Array<{ key: string; label: string }> }>(
        '/foods/meta'
      ),
    createCustom: (food: Partial<FoodItem>) =>
      request<{ success: boolean; food: FoodItem }>('/foods/custom', {
        method: 'POST',
        body: JSON.stringify(food),
      }),
  },

  meals: {
    logItem: (item: any) =>
      request<{ success: boolean; item: any }>('/meals/item', {
        method: 'POST',
        body: JSON.stringify(item),
      }),
    logBatch: (mealType: string, items: any[], date?: string) =>
      request<{ success: boolean; items: any[] }>('/meals/items-batch', {
        method: 'POST',
        body: JSON.stringify({ mealType, items, date }),
      }),
    updateItem: (id: string, data: any) =>
      request<{ success: boolean; item: any }>(`/meals/item/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    deleteItem: (id: string) =>
      request<{ success: boolean; message: string }>(`/meals/item/${id}`, {
        method: 'DELETE',
      }),
  },

  diet: {
    getActive: () => request<{ success: boolean; plan: DietPlan }>('/diet/active'),
    regenerate: () => request<{ success: boolean; plan: DietPlan }>('/diet/generate', { method: 'POST' }),
    getAlternatives: (itemId: string) =>
      request<{ success: boolean; itemId: string; alternatives: FoodAlternative[] }>(`/diet/alternatives/${itemId}`),
    replaceItem: (itemId: string, alternative: Partial<FoodAlternative>) =>
      request<{ success: boolean; item: any }>(`/diet/replace/${itemId}`, {
        method: 'POST',
        body: JSON.stringify({ alternative }),
      }),
  },

  workouts: {
    getActive: () =>
      request<{ success: boolean; plan: WorkoutPlan; stats: WorkoutStats }>('/workouts/active'),
    regenerate: () =>
      request<{ success: boolean; plan: WorkoutPlan }>('/workouts/generate', { method: 'POST' }),
    logSession: (data: { dayName: string; durationMin: number; completedExercises: string[]; notes?: string }) =>
      request<{ success: boolean; session: any; stats: WorkoutStats }>('/workouts/session', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getStats: () =>
      request<{ success: boolean; stats: WorkoutStats }>('/workouts/stats'),
  },

  progress: {
    log: (data: { date?: string; weightKg?: number; waistCm?: number; chestCm?: number; armsCm?: number; hipsCm?: number; notes?: string }) =>
      request<{ success: boolean; record: any }>('/progress/log', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getHistory: (days?: number) =>
      request<ProgressResponse>(`/progress/history${days ? `?days=${days}` : ''}`),
  },

  ai: {
    parseFood: (text: string) =>
      request<{ success: boolean; originalText: string; items: ParsedFoodItem[] }>('/ai/parse-food', {
        method: 'POST',
        body: JSON.stringify({ text }),
      }),
    consultFoodGuardian: (query: string) =>
      request<{ success: boolean; query: string; advice: FoodGuardianAdvice; userContext: any }>('/ai/food-guardian', {
        method: 'POST',
        body: JSON.stringify({ query }),
      }),
    analyzeCraving: (craving: string) =>
      request<{ success: boolean; analysis: CravingAnalysis }>('/ai/craving', {
        method: 'POST',
        body: JSON.stringify({ craving }),
      }),
    planTomorrow: (eventDescription: string) =>
      request<{ success: boolean; eventDescription: string; plan: TomorrowPlan }>('/ai/tomorrow-plan', {
        method: 'POST',
        body: JSON.stringify({ eventDescription }),
      }),
    chat: (message: string) =>
      request<{ success: boolean; reply: string }>('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message }),
      }),
    getChatHistory: (mode?: string) =>
      request<{ success: boolean; messages: Array<{ role: string; content: string; metadata?: string }> }>(
        `/ai/history${mode ? `?mode=${mode}` : ''}`
      ),
  },
};
