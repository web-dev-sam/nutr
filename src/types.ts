export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export type FoodEntry = {
  name: string
  amountEaten: number
  proteinPer100g: number
  kcalPer100g?: number
  fiberPer100g?: number
  carbsPer100g?: number
  fatPer100g?: number
  date: string
  // Chosen in the add/edit form. Older entries lack it: see mealForEntry().
  meal?: Meal
  // Portion entry (REQ-30):
  groupId?: string
  percentage?: number
  // Water tracking: stored as a food entry (amountEaten = ml, nutrients = 0),
  // excluded from the log list / nutrient totals, surfaced only as a water total.
  isWater?: boolean
}

// Payload emitted by the add/edit food form.
export type FoodEntryDraft = {
  id?: string
  name: string
  amountStr: string
  proteinPer100g: number
  kcalPer100g?: number
  fiberPer100g?: number
  carbsPer100g?: number
  fatPer100g?: number
  meal: Meal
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

// A Log Entry captured into a Group; logging a portion re-adds these, scaled.
export type GroupMember = {
  name: string
  amountEaten: number
  proteinPer100g: number
  kcalPer100g?: number
  fiberPer100g?: number
  carbsPer100g?: number
  fatPer100g?: number
}

export type FoodGroup = {
  id: string
  name: string
  members: GroupMember[]
  createdAt: number
}
