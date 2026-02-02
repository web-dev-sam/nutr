import { computed, ref } from 'vue'
import type { FoodEntry } from '../types'
import { useDateNavigation } from './useDateNavigation'
import { useLocalStorage } from '@vueuse/core'

const foodEntries = useLocalStorage('nutr-entries', [] as FoodEntry[])
const { currentDateString } = useDateNavigation()

const editMode = ref(false)
const editingEntry = ref<FoodEntry | null>(null)
const selectedItems = ref(new Set<string>())

export function useFoodEntries() {
  const todaysEntries = computed(() => {
    return foodEntries.value
      .filter((entry) => entry.date === (currentDateString.value || ''))
      .sort((a, b) => b.proteinPer100g * b.amountEaten - a.proteinPer100g * a.amountEaten)
  })

  const selectedEntries = computed(() => {
    if (selectedItems.value.size === 0) {
      return todaysEntries.value
    }
    return todaysEntries.value.filter(entry => selectedItems.value.has(entry.id))
  })

  const totalProtein = computed(() => {
    return selectedEntries.value.reduce((sum, entry) => sum + (entry.proteinEaten || 0), 0)
  })

  const totalKcal = computed(() => {
    return selectedEntries.value.reduce((sum, entry) => sum + (entry.kcalEaten || 0), 0)
  })

  const totalSaturatedFats = computed(() => {
    return selectedEntries.value.reduce((sum, entry) => sum + (entry.saturatedFatsEaten || 0), 0)
  })

  const totalSugar = computed(() => {
    return selectedEntries.value.reduce((sum, entry) => sum + (entry.sugarsEaten || 0), 0)
  })

  function addEntry(entry: FoodEntry) {
    foodEntries.value.push(entry)
  }

  function deleteEntry(id: string) {
    if (editingEntry.value?.id === id) {
      editingEntry.value = null
      editMode.value = false
    }
    foodEntries.value = foodEntries.value.filter((entry) => entry.id !== id)
  }

  return {
    foodEntries,
    todaysEntries,
    totalProtein,
    totalSaturatedFats,
    totalSugar,
    totalKcal,
    addEntry,
    deleteEntry,
    editMode,
    editingEntry,
    selectedItems
  }
}
