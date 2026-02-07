import { computed, ref, watch } from 'vue'
import type { SavedFoodEntry, EditMode } from '../types'
import { useDateNavigation } from './useDateNavigation'
import { useLocalStorage } from '@vueuse/core'
import {
  calculateFiberPercentage,
  calculateSaltPercentage,
  calculateSaturatedFatPercentage,
  calculateSugarPercentage,
  getAmountEaten,
} from '@/utils/food'

const foodEntries = useLocalStorage(
  'nutr-foods',
  {} as Record<string, Record<string, SavedFoodEntry>>,
)
const { currentDateString } = useDateNavigation()

const editMode = ref<EditMode>('save')
const editingEntryId = ref<string | null>(null)
const selectedItems = ref(new Set<string>())
const displayMode = ref<'good' | 'bad' | 'cost'>('good')
const costPerMode = ref<'protein' | 'kcal'>('protein')

// Rotate cost per mode every second
setInterval(() => {
  costPerMode.value = costPerMode.value === 'protein' ? 'kcal' : 'protein'
}, 3000)

export function useFoodEntries() {
  const todaysEntries = computed<[id: string, SavedFoodEntry][]>(() => {
    return Object.entries(foodEntries.value[currentDateString.value] ?? {})
      .filter(([_id, entry]) => !entry.isGrouped)
      .sort(
        ([_idA, foodA], [_idB, foodB]) =>
          foodB.proteinPer100g * foodB.amountEaten - foodA.proteinPer100g * foodA.amountEaten,
      )
  })

  const selectedEntries = computed(() => {
    if (selectedItems.value.size === 0) {
      return todaysEntries.value
    }
    return todaysEntries.value.filter(([id]) => selectedItems.value.has(id))
  })

  const totalProtein = computed(() => {
    return selectedEntries.value.reduce(
      (sum, [_id, entry]) => sum + (entry.isGroup ? 0 : getAmountEaten('protein', entry)),
      0,
    )
  })

  const totalKcal = computed(() => {
    return selectedEntries.value.reduce(
      (sum, [_id, entry]) => sum + (entry.isGroup ? 0 : getAmountEaten('kcal', entry)),
      0,
    )
  })

  const totalSaturatedFats = computed(() => {
    return selectedEntries.value.reduce(
      (sum, [_id, entry]) => sum + (entry.isGroup ? 0 : getAmountEaten('saturatedFats', entry)),
      0,
    )
  })

  const totalSugar = computed(() => {
    return selectedEntries.value.reduce(
      (sum, [_id, entry]) => sum + (entry.isGroup ? 0 : getAmountEaten('sugars', entry)),
      0,
    )
  })

  const totalCost = computed(() => {
    return selectedEntries.value.reduce((sum, [_id, entry]) => {
      if (entry.cost && entry.costAmount) {
        return sum + (entry.isGroup ? 0 : (entry.amountEaten * entry.cost) / entry.costAmount)
      }
      return sum
    }, 0)
  })

  const totalFiber = computed(() => {
    return selectedEntries.value.reduce(
      (sum, [_id, entry]) => sum + (entry.isGroup ? 0 : ((entry.fiberPer100g ?? 0) * entry.amountEaten) / 100),
      0,
    )
  })

  const totalSalt = computed(() => {
    return selectedEntries.value.reduce(
      (sum, [_id, entry]) => sum + (entry.isGroup ? 0 : ((entry.saltPer100g ?? 0) * entry.amountEaten) / 100),
      0,
    )
  })

  const fullyEnteredCosts = computed(() => {
    return selectedEntries.value.every(([_, e]) => e.cost && e.costAmount)
  })

  const eatenSugarRecommendation = computed(() => {
    const score = calculateSugarPercentage(totalSugar.value, totalKcal.value)
    if (score <= 5) return 'Very Good'
    if (score <= 10) return 'Good'
    if (score <= 15) return 'Moderate'
    return 'High'
  })

  const eatenSaturatedFatRecommendation = computed(() => {
    const score = calculateSaturatedFatPercentage(totalSaturatedFats.value, totalKcal.value)
    if (score <= 7) return 'Very Good'
    if (score <= 10) return 'Good'
    if (score <= 15) return 'Moderate'
    return 'High'
  })

  const eatenFiberRecommendation = computed(() => {
    const score = calculateFiberPercentage(totalFiber.value)

    if (score >= 100) return 'Very Good'
    if (score >= 75) return 'Good'
    if (score >= 50) return 'Low'
    return 'Not enough'
  })

  const eatenSaltRecommendation = computed(() => {
    const score = calculateSaltPercentage(totalSalt.value)

    if (score <= 75) return 'Very Good'
    if (score <= 100) return 'Good'
    if (score <= 150) return 'Moderate'
    return 'High'
  })

  const editingEntry = computed(() => {
    if (!editingEntryId.value) return null
    const savedEntry = foodEntries.value[currentDateString.value]?.[editingEntryId.value]
    if (!savedEntry) return null
    return { id: editingEntryId.value, ...savedEntry }
  })

  function addEntry(id: string, entry: SavedFoodEntry) {
    if (!foodEntries.value[currentDateString.value]) {
      foodEntries.value[currentDateString.value] = {
        [id]: entry,
      }
    } else {
      foodEntries.value[currentDateString.value]![id] = entry
    }
  }

  function deleteEntry(id: string) {
    if (editingEntryId.value === id) {
      editingEntryId.value = null
      editMode.value = 'save'
    }

    const entry = foodEntries.value[currentDateString.value]?.[id]

    // If this is a group, also delete all grouped items
    if (entry && entry.isGroup && entry.groupedItemIds) {
      for (const groupedId of entry.groupedItemIds) {
        delete foodEntries.value[currentDateString.value]?.[groupedId]
        selectedItems.value.delete(groupedId)
      }
    }

    delete foodEntries.value[currentDateString.value]?.[id]
    selectedItems.value.delete(id)
  }

  function ungroupEntry(id: string) {
    const groupEntry = foodEntries.value[currentDateString.value]?.[id]
    if (groupEntry && groupEntry.isGroup && groupEntry.groupedItemIds) {
      // Restore all grouped items
      for (const groupedId of groupEntry.groupedItemIds) {
        const entry = foodEntries.value[currentDateString.value]?.[groupedId]
        if (entry) {
          entry.isGrouped = false
        }
      }
      // Delete the group entry
      delete foodEntries.value[currentDateString.value]?.[id]
    }
  }

  function toggleDisplayMode() {
    if (displayMode.value === 'good') {
      displayMode.value = 'bad'
    } else if (displayMode.value === 'bad') {
      displayMode.value = 'cost'
    } else {
      displayMode.value = 'good'
    }
  }

  // Watch for selection changes to update editMode
  watch(
    () => selectedItems.value.size,
    (newSize) => {
      if (newSize > 1 && editMode.value === 'save') {
        editMode.value = 'group'
      } else if (newSize === 0 && editMode.value === 'group') {
        editMode.value = 'save'
      }
    },
  )

  return {
    foodEntries,
    todaysEntries,
    totalProtein,
    totalSaturatedFats,
    totalSugar,
    totalKcal,
    totalCost,
    totalFiber,
    totalSalt,
    addEntry,
    deleteEntry,
    ungroupEntry,
    editMode,
    editingEntry,
    editingEntryId,
    eatenSugarRecommendation,
    eatenSaturatedFatRecommendation,
    eatenFiberRecommendation,
    eatenSaltRecommendation,
    selectedItems,
    displayMode,
    fullyEnteredCosts,
    toggleDisplayMode,
    costPerMode,
  }
}
