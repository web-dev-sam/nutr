import type { FoodEntry, FoodSuggestion } from '../types'
import { calcMathExpr, roundGrams } from './math'

export function formatAmount(amount: number): string {
  return amount % 1 === 0 ? amount.toString() : amount.toFixed(1)
}

export function createOrUpdateFoodEntry(data: {
  name: string
  proteinPer100g: string
  amountEaten: string
  kcalPer100g: string
  saturatedFatsPer100g?: string
  sugarsPer100g?: string
  isMilkMode: boolean
  date: string
  id?: string
}): FoodEntry | null {
  if (!data.proteinPer100g) return null

  // Evaluate the amount eaten expression
  const evaluatedAmount = calcMathExpr(data.amountEaten.toString())
  if (isNaN(evaluatedAmount) || evaluatedAmount <= 0) return null

  // Convert grams to ml for milk mode (milk density ≈ 1.03 g/ml)
  const finalAmount = data.isMilkMode ? evaluatedAmount / 1.03 : evaluatedAmount

  const protein = (parseFloat(data.proteinPer100g) * finalAmount) / 100
  const kcal = data.kcalPer100g ? (parseFloat(data.kcalPer100g) * finalAmount) / 100 : undefined
  const saturatedFats = data.saturatedFatsPer100g
    ? (parseFloat(data.saturatedFatsPer100g) * finalAmount) / 100
    : undefined
  const sugars = data.sugarsPer100g ? (parseFloat(data.sugarsPer100g) * finalAmount) / 100 : undefined

  const newEntry: FoodEntry = {
    id: data.id ?? Date.now().toString(),
    name: data.name || 'Unnamed',
    proteinPer100g: parseFloat(data.proteinPer100g || '0'),
    kcalPer100g: parseFloat(data.kcalPer100g || '0') || undefined, // Store the kcal if provided
    saturatedFatsPer100g: parseFloat(data.saturatedFatsPer100g ?? '0') || undefined,
    sugarsPer100g: parseFloat(data.sugarsPer100g ?? '0') || undefined,
    amountEaten: evaluatedAmount, // Store the original input amount (grams)
    proteinEaten: roundGrams(protein),
    kcalEaten: roundGrams(kcal),
    saturatedFatsEaten: roundGrams(saturatedFats),
    sugarsEaten: roundGrams(sugars),
    date: data.date,
    isMilkMode: data.isMilkMode,
  }

  return newEntry
}

export const DEFAULT_FOODS = {
  'Avocado (1 Medium)': {
    proteinPer100g: 2.6,
    saturatedFatsPer100g: 3.8,
    sugarsPer100g: 1.4,
    kcal: 188,
    mediumPieceGram: 150,
  },
  'Banana (1 Medium)': {
    proteinPer100g: 1.2,
    saturatedFatsPer100g: 0,
    sugarsPer100g: 18.2,
    kcal: 86,
    mediumPieceGram: 118,
  },
  'Broccoli (100g)': {
    proteinPer100g: 3.3,
    saturatedFatsPer100g: 0,
    sugarsPer100g: 1.5,
    kcal: 29,
    mediumPieceGram: 100,
  },
  'Sweet Potato (100g)': {
    proteinPer100g: 1.3,
    saturatedFatsPer100g: 0,
    sugarsPer100g: 3,
    kcal: 96,
    mediumPieceGram: 100,
  },
  'Salmon (100g, raw)': {
    proteinPer100g: 20,
    saturatedFatsPer100g: 3,
    sugarsPer100g: 0,
    kcal: 200,
    mediumPieceGram: 100,
  },
  'Chicken Breast (100g, cooked)': {
    proteinPer100g: 30,
    saturatedFatsPer100g: 1.5,
    sugarsPer100g: 0,
    kcal: 157,
    mediumPieceGram: 100,
  },
  'Dark Chocolate Lindt 100% (1/21 Square)': {
    proteinPer100g: 13,
    saturatedFatsPer100g: 34,
    sugarsPer100g: 0.5,
    kcal: 614,
    mediumPieceGram: 2.38,
  },
  'Dark Chocolate Lindt 99% (1/21 Square)': {
    proteinPer100g: 14,
    saturatedFatsPer100g: 29,
    sugarsPer100g: 0.4,
    kcal: 565,
    mediumPieceGram: 2.38,
  },
}
