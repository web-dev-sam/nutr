import type { FoodEntry } from '../types'
import { calcMathExpr } from './math'

export function formatAmount(amount: number): string {
  return amount % 1 === 0 ? amount.toString() : amount.toFixed(1)
}

export function createFoodEntry(
  name: string,
  proteinPer100g: string,
  amountEaten: string,
  kcalPer100g: string,
  isMilkMode: boolean,
  date: string
): FoodEntry | null {
  if (!proteinPer100g || !amountEaten) return null

  // Evaluate the amount eaten expression
  const evaluatedAmount = calcMathExpr(amountEaten.toString())
  if (isNaN(evaluatedAmount) || evaluatedAmount <= 0) return null

  // Convert grams to ml for milk mode (milk density ≈ 1.03 g/ml)
  const finalAmount = isMilkMode ? evaluatedAmount / 1.03 : evaluatedAmount

  const protein = (parseFloat(proteinPer100g) * finalAmount) / 100
  const kcal = kcalPer100g ? (parseFloat(kcalPer100g) * finalAmount) / 100 : undefined

  const newEntry: FoodEntry = {
    id: Date.now().toString(),
    name: name || 'Unnamed',
    proteinPer100g: parseFloat(proteinPer100g),
    kcalPer100g: parseFloat(kcalPer100g) || undefined, // Store the kcal if provided
    amountEaten: evaluatedAmount, // Store the original input amount (grams)
    protein: Math.round(protein * 10) / 10,
    kcal: kcal ? Math.round(kcal * 10) / 10 : undefined,
    date,
    isMilkMode
  }

  return newEntry
}
