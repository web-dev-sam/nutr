import { computed, ref, watch } from 'vue'
import type { SavedFoodEntry, EditMode } from '../types'
import { useDateNavigation } from './useDateNavigation'
import { useLocalStorage } from '@vueuse/core'
import {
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
      (sum, [_id, entry]) => sum + getAmountEaten('protein', entry),
      0,
    )
  })

  const totalKcal = computed(() => {
    return selectedEntries.value.reduce(
      (sum, [_id, entry]) => sum + getAmountEaten('kcal', entry),
      0,
    )
  })

  const totalSaturatedFats = computed(() => {
    return selectedEntries.value.reduce(
      (sum, [_id, entry]) => sum + getAmountEaten('saturatedFats', entry),
      0,
    )
  })

  const totalSugar = computed(() => {
    return selectedEntries.value.reduce(
      (sum, [_id, entry]) => sum + getAmountEaten('sugars', entry),
      0,
    )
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
    console.log('Saturated Fat Score:', score)
    if (score <= 7) return 'Very Good'
    if (score <= 10) return 'Good'
    if (score <= 15) return 'Moderate'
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
    addEntry,
    deleteEntry,
    ungroupEntry,
    editMode,
    editingEntry,
    editingEntryId,
    eatenSugarRecommendation,
    eatenSaturatedFatRecommendation,
    selectedItems,
  }
}
