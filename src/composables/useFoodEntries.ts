import { computed, ref } from 'vue'
import type { SavedFoodEntry } from '../types'
import { useDateNavigation } from './useDateNavigation'
import { useLocalStorage } from '@vueuse/core'
import { getAmountEaten } from '@/utils/food'

const foodEntries = useLocalStorage(
  'nutr-foods',
  {} as Record<string, Record<string, SavedFoodEntry>>,
)
const { currentDateString } = useDateNavigation()

const editMode = ref(false)
const editingEntryId = ref<string | null>(null)
const selectedItems = ref(new Set<string>())

export function useFoodEntries() {
  const todaysEntries = computed<[id: string, SavedFoodEntry][]>(() => {
    return Object.entries(foodEntries.value[currentDateString.value] ?? {}).sort(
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
      editMode.value = false
    }
    delete foodEntries.value[currentDateString.value]?.[id]
    selectedItems.value.delete(id)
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
    editingEntryId,
    selectedItems,
  }
}
