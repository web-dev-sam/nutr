import { computed } from 'vue'
import type { FoodEntry } from '../types'
import { useDateNavigation } from './useDateNavigation'
import { useLocalStorage } from '@vueuse/core'

const foodEntries = useLocalStorage('nutr-entries', [] as FoodEntry[])
const { currentDateString } = useDateNavigation()

export function useFoodEntries() {
  const todaysEntries = computed(() => {
    return foodEntries.value
      .filter(entry => entry.date === (currentDateString.value || ''))
      .sort((a, b) => b.protein - a.protein)
  })

  const totalProtein = computed(() => {
    return todaysEntries.value.reduce((sum, entry) => sum + entry.protein, 0)
  })

  const totalKcal = computed(() => {
    return todaysEntries.value.reduce((sum, entry) => sum + (entry.kcal || 0), 0)
  })

  function addEntry(entry: FoodEntry) {
    foodEntries.value.push(entry)
  }

  function deleteEntry(id: string) {
    foodEntries.value = foodEntries.value.filter(entry => entry.id !== id)
  }

  return {
    foodEntries,
    todaysEntries,
    totalProtein,
    totalKcal,
    addEntry,
    deleteEntry
  }
}