import type { Meal } from '@/types'

// Display order of meal sections in the log and of the picker buttons.
export const MEALS: { value: Meal; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
]

// Default meal for a point in time; snack is never a default.
//   Breakfast: 04:00–10:59 · Lunch: 11:00–16:59 · Dinner: 17:00–03:59
export function mealForTime(time: Date): Meal {
  const h = time.getHours()
  if (h >= 4 && h < 11) return 'breakfast'
  if (h >= 11 && h < 17) return 'lunch'
  return 'dinner'
}

// Entry ids are millisecond epoch timestamps (Date.now()) of creation.
export function mealForEntry(id: string, meal?: Meal): Meal {
  return meal ?? mealForTime(new Date(Number(id)))
}
