import type { SavedFoodEntry } from '../types'
import { calcMathExpr, roundGrams } from './math'

export function formatAmount(amount: number): string {
  return amount % 1 === 0 ? amount.toString() : roundGrams(amount).toString()
}

export function createOrUpdateFoodEntry(data: {
  name: string
  proteinPer100g: string
  amountEaten: string
  kcalPer100g: string
  saturatedFatsPer100g?: string
  sugarsPer100g?: string
  fiberPer100g?: string
  saltPer100g?: string
  cost?: string
  costAmount?: string
  isMilkMode: boolean
  date: string
  id?: string
}): { id: string; entry: SavedFoodEntry } | null {
  if (!data.proteinPer100g) return null

  // Evaluate the amount eaten expression
  const evaluatedAmount = calcMathExpr(data.amountEaten.toString())
  if (isNaN(evaluatedAmount)) return null

  const entry: SavedFoodEntry = {
    name: data.name || 'Unnamed',
    proteinPer100g: parseFloat(data.proteinPer100g || '0'),
    kcalPer100g: parseFloat(data.kcalPer100g || '0') || undefined,
    saturatedFatsPer100g: parseFloat(data.saturatedFatsPer100g ?? '0') || undefined,
    sugarsPer100g: parseFloat(data.sugarsPer100g ?? '0') || undefined,
    fiberPer100g: parseFloat(data.fiberPer100g ?? '0') || undefined,
    saltPer100g: parseFloat(data.saltPer100g ?? '0') || undefined,
    amountEaten: evaluatedAmount,
    date: data.date,
    isMilkMode: data.isMilkMode,
    cost: parseFloat(data.cost || '0') || undefined,
    costAmount: parseFloat(data.costAmount || '100') || undefined,
  }

  return {
    id: data.id ?? Date.now().toString(),
    entry,
  }
}

export function getAmountEaten(
  nutrient: 'protein' | 'kcal' | 'saturatedFats' | 'sugars',
  entry: SavedFoodEntry,
): number {
  // Convert grams to ml for milk mode (milk density ≈ 1.03 g/ml)
  const milkNormalizedAmountEaten = entry.isMilkMode ? entry.amountEaten / 1.03 : entry.amountEaten
  const per100gKey = `${nutrient}Per100g` as const
  const amountEaten = ((entry[per100gKey] ?? 0) * milkNormalizedAmountEaten) / 100
  return amountEaten
}

/**
 * WHO recommends less than 10% of total energy intake from free sugars, ideally less than 5% for additional health benefits
 */
export function calculateSugarPercentage(sugarGrams: number, totalKcal: number): number {
  if (totalKcal === 0) return 0
  const KCAL_PER_GRAM_SUGAR = 4
  const sugarKcal = sugarGrams * KCAL_PER_GRAM_SUGAR
  return (sugarKcal / totalKcal) * 100
}

/**
 * WHO recommends less than 10% of total energy intake from saturated fats, ideally less than 7% for additional health benefits
 */
export function calculateSaturatedFatPercentage(
  saturatedFatGrams: number,
  totalKcal: number,
): number {
  if (totalKcal === 0) return 0
  const KCAL_PER_GRAM_FAT = 9
  const fatKcal = saturatedFatGrams * KCAL_PER_GRAM_FAT
  return (fatKcal / totalKcal) * 100
}

/**
 * WHO recommends less than 5g of salt per day for adults
 */
export function calculateSaltPercentage(saltGrams: number, maxSalt = 5) {
  return (saltGrams / maxSalt) * 100
}

/**
 * WHO recommends at least 25g of fiber per day for adults
 */
export function calculateFiberPercentage(fiberGrams: number, recommendedFiber = 25) {
  return (fiberGrams / recommendedFiber) * 100
}

export const DEFAULT_FOODS = {
  'Avocado (1 Medium)': {
    proteinPer100g: 2.6,
    saturatedFatsPer100g: 3.8,
    sugarsPer100g: 1.4,
    kcal: 188,
    fiberPer100g: 6.7,
    saltPer100g: 0.01,
    cost: 2.5,
    costAmount: 100,
    mediumPieceGram: 150,
  },
  'Banana (1 Medium)': {
    proteinPer100g: 1.2,
    saturatedFatsPer100g: 0,
    sugarsPer100g: 18.2,
    kcal: 86,
    fiberPer100g: 2.6,
    saltPer100g: 0.01,
    cost: 0.3,
    costAmount: 100,
    mediumPieceGram: 118,
  },
  'Broccoli (100g)': {
    proteinPer100g: 3.3,
    saturatedFatsPer100g: 0,
    sugarsPer100g: 1.5,
    kcal: 29,
    fiberPer100g: 2.6,
    saltPer100g: 0.03,
    cost: 1.2,
    costAmount: 100,
    mediumPieceGram: 100,
  },
  'Sweet Potato (100g)': {
    proteinPer100g: 1.3,
    saturatedFatsPer100g: 0,
    sugarsPer100g: 3,
    kcal: 96,
    fiberPer100g: 3.3,
    saltPer100g: 0.00,
    cost: 0.8,
    costAmount: 100,
    mediumPieceGram: 100,
  },
  'Salmon (100g, raw)': {
    proteinPer100g: 20,
    saturatedFatsPer100g: 3,
    sugarsPer100g: 0,
    kcal: 200,
    fiberPer100g: 0,
    saltPer100g: 0.06,
    cost: 8.0,
    costAmount: 100,
    mediumPieceGram: 100,
  },
  'Chicken Breast (100g, cooked)': {
    proteinPer100g: 30,
    saturatedFatsPer100g: 1.5,
    sugarsPer100g: 0,
    kcal: 157,
    fiberPer100g: 0,
    saltPer100g: 0.08,
    cost: 4.5,
    costAmount: 100,
    mediumPieceGram: 100,
  },
  'Dark Chocolate Lindt 100% (1/21 Square)': {
    proteinPer100g: 13,
    saturatedFatsPer100g: 34,
    sugarsPer100g: 0.5,
    kcal: 614,
    fiberPer100g: 10.9,
    saltPer100g: 0.02,
    cost: 4.0,
    costAmount: 100,
    mediumPieceGram: 2.38,
  },
  'Dark Chocolate Lindt 99% (1/21 Square)': {
    proteinPer100g: 14,
    saturatedFatsPer100g: 29,
    sugarsPer100g: 0.4,
    kcal: 565,
    fiberPer100g: 10.9,
    saltPer100g: 0.02,
    cost: 4.0,
    costAmount: 100,
    mediumPieceGram: 2.38,
  },
}
