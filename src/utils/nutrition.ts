import type { FoodEntry } from '@/types'

export function calcEntryNutrients(entry: FoodEntry) {
  // Open container contributes 0 until closed (REQ-43)
  if (entry.containerStart != null && entry.containerEnd == null) {
    return { protein: 0, kcal: null, fiber: null }
  }
  return {
    protein: (entry.proteinPer100g * entry.amountEaten) / 100,
    kcal: entry.kcalPer100g != null ? (entry.kcalPer100g * entry.amountEaten) / 100 : null,
    fiber: entry.fiberPer100g != null ? (entry.fiberPer100g * entry.amountEaten) / 100 : null,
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
