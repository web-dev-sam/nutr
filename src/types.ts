export type FoodEntry = {
  name: string
  amountEaten: number
  proteinPer100g: number
  kcalPer100g?: number
  fiberPer100g?: number
  carbsPer100g?: number
  fatPer100g?: number
  date: string
  // Container mode (REQ-41–48):
  containerStart?: number
  containerEnd?: number
  startAutoFilled?: boolean
  // Portion entry (REQ-30):
  groupId?: string
  percentage?: number
  // Water tracking: stored as a food entry (amountEaten = ml, nutrients = 0),
  // excluded from the log list / nutrient totals, surfaced only as a water total.
  isWater?: boolean
}

export type UserProfile = {
  weight: string
  height: string
  age: string
  gender: number
  activity: number
  goal: number
}

export type NutritionData = {
  name: string
  brand?: string
  proteinPer100g: number
  kcalPer100g?: number
  fiberPer100g?: number
  carbsPer100g?: number
  fatPer100g?: number
}

export type ExerciseEntry = {
  kcalBurned: number
  date: string
}

export type FoodGroup = {
  id: string
  name: string
  proteinPer100g: number
  kcalPer100g?: number
  fiberPer100g?: number
  carbsPer100g?: number
  fatPer100g?: number
  totalWeight: number
  createdAt: number
}
