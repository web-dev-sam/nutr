export type FoodEntry = {
  id: string
  name: string
  proteinPer100g: number
  amountEaten: number
  kcalPer100g?: number
  protein: number
  kcal?: number
  date: string
  isMilkMode?: boolean
}

export type FoodSuggestion = {
  name: string;
  amount: number;
  isMilkMode: boolean;
  proteinPer100g: number;
  kcalPer100g?: number;
};