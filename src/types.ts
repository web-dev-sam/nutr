export type SavedFoodEntry = {
  name: string
  amountEaten: number
  proteinPer100g: number
  kcalPer100g?: number
  saturatedFatsPer100g?: number
  sugarsPer100g?: number
  date: string
  isMilkMode?: boolean
  isGrouped?: boolean
  isGroup?: boolean
  groupedItemIds?: string[]
}

export type EditMode = 'save' | 'edit' | 'group'

export type FoodSuggestion = {
  name: string
  amount: number
  isMilkMode: boolean
  proteinPer100g: number
  saturatedFatsPer100g?: number
  sugarsPer100g?: number
  kcalPer100g?: number
}

export const BAD_STAT = {
  SUGARS: 'sugars',
  SATURATED_FATS: 'saturatedFats',
} as const
export type BadStat = (typeof BAD_STAT)[keyof typeof BAD_STAT]
