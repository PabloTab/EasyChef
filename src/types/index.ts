export interface User {
  id: string;
  email: string;
  householdSize: number;
  budgetRange: BudgetRange;
  preferences?: string[];
  createdAt: Date;
}

export type BudgetRange = 
  | 'under-50'
  | '50-100'
  | '100-150'
  | '150-200'
  | '200-300'
  | 'over-300';

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
  category: IngredientCategory;
}

export type IngredientCategory = 
  | 'produce'
  | 'meat'
  | 'dairy'
  | 'pantry'
  | 'frozen'
  | 'bakery'
  | 'beverages'
  | 'other';

export interface Meal {
  id: string;
  name: string;
  ingredients: Ingredient[];
  prepTime: number; // in minutes
  servings: number;
  estimatedCost?: number;
  tags?: string[];
}

export type MealType = 'breakfast' | 'lunch' | 'dinner';

export interface DayMealPlan {
  date: string; // ISO date string
  breakfast?: Meal;
  lunch?: Meal;
  dinner?: Meal;
}

export interface WeeklyPlan {
  id: string;
  userId: string;
  title: string;
  mealsByDay: DayMealPlan[];
  householdSize: number;
  estimatedCost: number;
  tags: string[];
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
  likes?: number;
  comments?: number;
  userName?: string;
}

export interface GroceryItem {
  name: string;
  category: IngredientCategory;
  quantity: number;
  unit: string;
  checked: boolean;
}

export interface MealPrepStep {
  description: string;
  estimatedTime: number; // in minutes
  storageType: 'fridge' | 'freezer' | 'counter';
  meals: string[]; // meal names
}

export interface MealPrepPlan {
  steps: MealPrepStep[];
  totalPrepTime: number;
}
