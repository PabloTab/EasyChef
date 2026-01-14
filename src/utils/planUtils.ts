import { WeeklyPlan, GroceryItem, MealPrepPlan, MealPrepStep, IngredientCategory, Meal } from '../types';

export function generateGroceryList(plan: WeeklyPlan, householdSize?: number): GroceryItem[] {
  const ingredientMap = new Map<string, { quantity: number; unit: string; category: IngredientCategory }>();
  
  // Scale factor based on household size
  const scaleFactor = householdSize ? householdSize / plan.householdSize : 1;

  plan.mealsByDay.forEach(dayPlan => {
    [dayPlan.breakfast, dayPlan.lunch, dayPlan.dinner].forEach(meal => {
      if (meal) {
        meal.ingredients.forEach(ingredient => {
          const key = `${ingredient.name.toLowerCase()}_${ingredient.unit}`;
          const existing = ingredientMap.get(key);
          if (existing) {
            existing.quantity += ingredient.quantity * scaleFactor;
          } else {
            ingredientMap.set(key, {
              quantity: ingredient.quantity * scaleFactor,
              unit: ingredient.unit,
              category: ingredient.category,
            });
          }
        });
      }
    });
  });

  const groceryItems: GroceryItem[] = Array.from(ingredientMap.entries()).map(([key, value]) => {
    const name = key.split('_')[0];
    return {
      name: name.charAt(0).toUpperCase() + name.slice(1),
      category: value.category,
      quantity: Math.ceil(value.quantity * 100) / 100, // Round to 2 decimals
      unit: value.unit,
      checked: false,
    };
  });

  // Sort by category
  const categoryOrder: IngredientCategory[] = ['produce', 'meat', 'dairy', 'pantry', 'frozen', 'bakery', 'beverages', 'other'];
  groceryItems.sort((a, b) => {
    const aIndex = categoryOrder.indexOf(a.category);
    const bIndex = categoryOrder.indexOf(b.category);
    return aIndex - bIndex;
  });

  return groceryItems;
}

export function generateMealPrepPlan(plan: WeeklyPlan): MealPrepPlan {
  const steps: MealPrepStep[] = [];
  const mealMap = new Map<string, Meal>();

  // Collect all unique meals
  plan.mealsByDay.forEach(dayPlan => {
    [dayPlan.breakfast, dayPlan.lunch, dayPlan.dinner].forEach(meal => {
      if (meal && !mealMap.has(meal.id)) {
        mealMap.set(meal.id, meal);
      }
    });
  });

  // Group meals that can be prepped together
  const meals = Array.from(mealMap.values());
  
  // Batch cooking opportunities (meals with prep time > 15 minutes)
  const batchMeals = meals.filter(m => m.prepTime > 15);
  
  if (batchMeals.length > 0) {
    steps.push({
      description: `Prep batch cooking items: ${batchMeals.map(m => m.name).join(', ')}`,
      estimatedTime: Math.max(...batchMeals.map(m => m.prepTime)),
      storageType: 'fridge',
      meals: batchMeals.map(m => m.name),
    });
  }

  // Quick prep items (15 minutes or less)
  const quickMeals = meals.filter(m => m.prepTime <= 15 && !batchMeals.includes(m));
  if (quickMeals.length > 0) {
    steps.push({
      description: `Quick prep for: ${quickMeals.map(m => m.name).join(', ')}`,
      estimatedTime: quickMeals.reduce((sum, m) => sum + m.prepTime, 0),
      storageType: 'fridge',
      meals: quickMeals.map(m => m.name),
    });
  }

  const totalPrepTime = steps.reduce((sum, step) => sum + step.estimatedTime, 0);

  return {
    steps: steps.length > 0 ? steps : [{
      description: 'No batch prep needed. Meals are simple enough to prepare daily.',
      estimatedTime: 0,
      storageType: 'fridge',
      meals: [],
    }],
    totalPrepTime,
  };
}

export function calculatePlanCost(plan: WeeklyPlan): number {
  let totalCost = 0;
  plan.mealsByDay.forEach(dayPlan => {
    [dayPlan.breakfast, dayPlan.lunch, dayPlan.dinner].forEach(meal => {
      if (meal?.estimatedCost) {
        totalCost += meal.estimatedCost;
      }
    });
  });
  return Math.round(totalCost * 100) / 100;
}

export function getTotalPrepTime(plan: WeeklyPlan): number {
  const mealSet = new Set<string>();
  let totalTime = 0;
  
  plan.mealsByDay.forEach(dayPlan => {
    [dayPlan.breakfast, dayPlan.lunch, dayPlan.dinner].forEach(meal => {
      if (meal && !mealSet.has(meal.id)) {
        mealSet.add(meal.id);
        totalTime += meal.prepTime;
      }
    });
  });
  
  return totalTime;
}
