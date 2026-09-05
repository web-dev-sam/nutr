import type { FoodEntry } from '@/types'

export function calcEntryNutrients(entry: FoodEntry) {
  // Open container contributes 0 until closed (REQ-43)
  if (entry.containerStart != null && entry.containerEnd == null) {
    return { protein: 0, kcal: null, fiber: null, carbs: null, fat: null }
  }
  return {
    protein: (entry.proteinPer100g * entry.amountEaten) / 100,
    kcal: entry.kcalPer100g != null ? (entry.kcalPer100g * entry.amountEaten) / 100 : null,
    fiber: entry.fiberPer100g != null ? (entry.fiberPer100g * entry.amountEaten) / 100 : null,
    carbs: entry.carbsPer100g != null ? (entry.carbsPer100g * entry.amountEaten) / 100 : null,
    fat: entry.fatPer100g != null ? (entry.fatPer100g * entry.amountEaten) / 100 : null,
  }
}

// Mifflin-St Jeor with linear gender interpolation (0 = female, 1 = male)
export function calcBMR(w: number, h: number, a: number, gender: number): number {
  return 10 * w + 6.25 * h - 5 * a + (-161 + gender * 166)
}

export function calcTDEE(bmr: number, activity: number): number {
  return Math.round(bmr * (1.2 + activity * 0.7))
}

// deficitRatio: (TDEE - calorieGoal) / TDEE, in [0,1]. Scales protein toward 3.1g/kg cap.
export function calcProteinGoal(
  weight: number,
  age: number,
  goal: number,
  activity: number,
  deficitRatio = 0,
): number {
  const base = 1.0 + goal * 0.6 + activity * (0.4 + goal * 0.4)
  const baseRate = age >= 65 ? base - 0.2 : base
  const maxRate = 3.1
  const rate = deficitRatio > 0
    ? Math.min(baseRate + deficitRatio * (maxRate - baseRate), maxRate)
    : baseRate
  return Math.round(rate * weight)
}

// Fat: 30% of the calorie budget at 9 kcal/g.
export function calcFatGoal(calories: number): number {
  return Math.round((calories * 0.3) / 9)
}

// Carbs: calories left after protein (4 kcal/g) and fat (9 kcal/g), at 4 kcal/g.
export function calcCarbsGoal(calories: number, proteinG: number, fatG: number): number {
  return Math.max(0, Math.round((calories - proteinG * 4 - fatG * 9) / 4))
}
