import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(n: number, decimals = 1): string {
  return n.toFixed(decimals)
}

export function getMealType(): string {
  const hour = new Date().getHours()
  if (hour < 10) return 'breakfast'
  if (hour < 14) return 'lunch'
  if (hour < 17) return 'snack'
  return 'dinner'
}

export type NutrientData = {
  calories: number
  protein: number
  carbs: number
  fats: number
  fiber?: number
  sugar?: number
  vitamins?: Record<string, number>
  minerals?: Record<string, number>
}

export const COMMON_FOODS: { name: string; nutrients: NutrientData }[] = [
  { name: 'Banana', nutrients: { calories: 105, protein: 1.3, carbs: 27, fats: 0.4, fiber: 3.1, sugar: 14 } },
  { name: 'Chicken Breast (100g)', nutrients: { calories: 165, protein: 31, carbs: 0, fats: 3.6 } },
  { name: 'Brown Rice (1 cup)', nutrients: { calories: 216, protein: 5, carbs: 45, fats: 1.8, fiber: 3.5 } },
  { name: 'Egg (1 large)', nutrients: { calories: 78, protein: 6, carbs: 0.6, fats: 5, vitamins: { A: 270, D: 41, B12: 0.6 }, minerals: { iron: 0.9, zinc: 0.6 } } },
  { name: 'Salmon (100g)', nutrients: { calories: 208, protein: 20, carbs: 0, fats: 13, vitamins: { D: 526, B12: 3.2 }, minerals: { selenium: 37 } } },
  { name: 'Avocado (1/2)', nutrients: { calories: 160, protein: 2, carbs: 9, fats: 15, fiber: 7, vitamins: { K: 14, B6: 0.2 }, minerals: { potassium: 485 } } },
  { name: 'Greek Yogurt (170g)', nutrients: { calories: 100, protein: 17, carbs: 6, fats: 0.7, sugar: 6 } },
  { name: 'Oatmeal (1 cup)', nutrients: { calories: 154, protein: 5, carbs: 27, fats: 2.6, fiber: 4 } },
  { name: 'Almonds (28g)', nutrients: { calories: 164, protein: 6, carbs: 6, fats: 14, fiber: 3.5, vitamins: { E: 7.3 }, minerals: { magnesium: 76 } } },
  { name: 'Broccoli (100g)', nutrients: { calories: 34, protein: 3, carbs: 7, fats: 0.4, fiber: 2.6, vitamins: { C: 89, K: 102 }, minerals: { potassium: 316 } } },
  { name: 'Sweet Potato (1 medium)', nutrients: { calories: 103, protein: 2, carbs: 24, fats: 0.1, fiber: 3.8, vitamins: { A: 21900, C: 22 }, minerals: { potassium: 542 } } },
  { name: 'Whole Wheat Bread (1 slice)', nutrients: { calories: 81, protein: 4, carbs: 14, fats: 1.1, fiber: 1.9 } },
  { name: 'Apple (1 medium)', nutrients: { calories: 95, protein: 0.5, carbs: 25, fats: 0.3, fiber: 4.4, sugar: 19 } },
  { name: 'Tofu (100g)', nutrients: { calories: 76, protein: 8, carbs: 1.9, fats: 4.8, minerals: { calcium: 350, iron: 5.4 } } },
  { name: 'Spinach (100g)', nutrients: { calories: 23, protein: 2.9, carbs: 3.6, fats: 0.4, fiber: 2.2, vitamins: { A: 9377, K: 483, C: 28 }, minerals: { iron: 2.7 } } },
]
