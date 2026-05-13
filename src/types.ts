export type SavedFoodEntry = {
  name: string
  amountEaten: number
  proteinPer100g: number
  kcalPer100g?: number
  saturatedFatsPer100g?: number
  sugarsPer100g?: number
  fiberPer100g?: number
  saltPer100g?: number
  date: string
  isMilkMode?: boolean
  isGrouped?: boolean
  isGroup?: boolean
  groupedItemIds?: string[]
  cost?: number
  costAmount?: number
}

export type EditMode = 'save' | 'edit' | 'group' | 'profile'

export type FoodSuggestion = {
  name: string
  amount: number
  isMilkMode: boolean
  proteinPer100g: number
  saturatedFatsPer100g?: number
  sugarsPer100g?: number
  kcalPer100g?: number
  fiberPer100g?: number
  saltPer100g?: number
  cost?: number
  costAmount?: number
}

export type NutritionData = {
  name: string
  brand?: string
  proteinPer100g: number
  kcalPer100g?: number
  fiberPer100g?: number
  saltPer100g?: number
}

export const BAD_STAT = {
  SUGARS: 'sugars',
  SATURATED_FATS: 'saturatedFats',
  SALT: 'salt',
  FIBER: 'fiber',
} as const
export type BadStat = (typeof BAD_STAT)[keyof typeof BAD_STAT]
