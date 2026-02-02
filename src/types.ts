export type FoodEntry = {
  id: string
  name: string
  amountEaten: number
  proteinPer100g: number
  kcalPer100g?: number
  saturatedFatsPer100g?: number
  sugarsPer100g?: number
  proteinEaten: number
  kcalEaten?: number
  saturatedFatsEaten?: number
  sugarsEaten?: number
  date: string
  isMilkMode?: boolean
}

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
export type BadStat = typeof BAD_STAT[keyof typeof BAD_STAT]
