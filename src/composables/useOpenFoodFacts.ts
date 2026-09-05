import { ref } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import type { NutritionData } from '../types'
import { roundGrams } from '@/utils/math'

type CacheEntry = { data: NutritionData; cachedAt: number }

const CACHE_TTL = 30 * 24 * 60 * 60 * 1000
const barcodeCache = useLocalStorage<Record<string, CacheEntry>>('nutr-barcode-cache', {})

export function useOpenFoodFacts() {
  const loading = ref(false)

  async function fetchByBarcode(barcode: string): Promise<NutritionData | null> {
    const cached = barcodeCache.value[barcode]
    if (cached && Date.now() - cached.cachedAt < CACHE_TTL) {
      return cached.data
    }

    loading.value = true
    try {
      const res = await fetch(
        `https://world.openfoodfacts.org/api/v2/product/${barcode}.json`,
      )
      if (!res.ok) return null

      const data = await res.json()
      if (data.status !== 1 || !data.product) return null

      const { product } = data
      const n = product.nutriments ?? {}

      const result: NutritionData = {
        name: product.product_name || 'Unknown',
        brand: product.brands || undefined,
        proteinPer100g: roundGrams(n['proteins_100g'] ?? 0),
        kcalPer100g: n['energy-kcal_100g'] != null ? Math.round(n['energy-kcal_100g']) : undefined,
        fiberPer100g: n['fiber_100g'] != null ? roundGrams(n['fiber_100g']) : undefined,
        carbsPer100g: n['carbohydrates_100g'] != null ? roundGrams(n['carbohydrates_100g']) : undefined,
        fatPer100g: n['fat_100g'] != null ? roundGrams(n['fat_100g']) : undefined,
      }

      barcodeCache.value[barcode] = { data: result, cachedAt: Date.now() }
      return result
    } catch {
      return null
    } finally {
      loading.value = false
    }
  }

  return { loading, fetchByBarcode }
}
