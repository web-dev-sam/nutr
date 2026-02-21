import { computed, ref, watch } from 'vue'
import type { SavedFoodEntry, EditMode, BadStat } from '../types'
import { BAD_STAT } from '../types'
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
const shownBadStat = ref<BadStat>(BAD_STAT.FIBER)

// Profile data
const savedProfile = useLocalStorage('nutr-profile', {
  weight: '70',
  height: '170',
  gender: 0.5,
  age: '30',
  activity: 0.5,
  goal: 0.5,
})

const fiberGoal = useLocalStorage('nutr-fiber-goal', 25)
const proteinGoalOverride = useLocalStorage<number | null>('nutr-protein-goal-override', null)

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
      (sum, [_id, entry]) =>
        sum + (entry.isGroup ? 0 : ((entry.fiberPer100g ?? 0) * entry.amountEaten) / 100),
      0,
    )
  })

  const totalSalt = computed(() => {
    return selectedEntries.value.reduce(
      (sum, [_id, entry]) =>
        sum + (entry.isGroup ? 0 : ((entry.saltPer100g ?? 0) * entry.amountEaten) / 100),
      0,
    )
  })

  const fullyEnteredCosts = computed(() => {
    return selectedEntries.value.every(([_, e]) => e.cost && e.costAmount)
  })

  // Profile calculations
  const bmr = computed(() => {
    const weight = parseFloat(savedProfile.value.weight) || 0
    const height = parseFloat(savedProfile.value.height) || 0
    const age = parseFloat(savedProfile.value.age) || 0
    const base = 10 * weight + 6.25 * height - 5 * age
    const adjustment = -161 + savedProfile.value.gender * 166 // Linear from -161 (F) to 5 (M)
    return base + adjustment
  })

  const pal = computed(() => 1.2 + savedProfile.value.activity * 0.7) // 1.2 to 1.9

  const tdee = computed(() => bmr.value * pal.value)

  const proteinGoal = computed(() => {
    const weight = parseFloat(savedProfile.value.weight) || 0
    const age = parseFloat(savedProfile.value.age) || 0
    // Base: 1.0-1.4 for cardio, 1.6-2.4 for bulking
    const base =
      1.0 +
      savedProfile.value.goal * 0.6 +
      savedProfile.value.activity * (0.4 + savedProfile.value.goal * 0.4)
    let adjustedBase = base
    if (age > 65) adjustedBase += 0.2
    return adjustedBase * weight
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

  // Remaining/excess amounts for each stat
  const sugarRemaining = computed(() => {
    if (eatenSugarRecommendation.value === 'Very Good') return null

    if (eatenSugarRecommendation.value === 'Good') {
      // Show how much to reach Very Good (5% of kcal)
      const veryGoodThreshold = (totalKcal.value * 0.05) / 4
      return veryGoodThreshold - totalSugar.value
    }

    // Show how much to reach Good (10% of kcal)
    const goodThreshold = (totalKcal.value * 0.1) / 4
    return goodThreshold - totalSugar.value
  })

  const saturatedFatRemaining = computed(() => {
    if (eatenSaturatedFatRecommendation.value === 'Very Good') return null

    if (eatenSaturatedFatRecommendation.value === 'Good') {
      // Show how much to reach Very Good (7% of kcal)
      const veryGoodThreshold = (totalKcal.value * 0.07) / 9
      return veryGoodThreshold - totalSaturatedFats.value
    }

    // Show how much to reach Good (10% of kcal)
    const goodThreshold = (totalKcal.value * 0.1) / 9
    return goodThreshold - totalSaturatedFats.value
  })

  const saltRemaining = computed(() => {
    if (eatenSaltRecommendation.value === 'Very Good') return null

    if (eatenSaltRecommendation.value === 'Good') {
      // Show how much to reach Very Good (3.75g = 75% of 5g)
      return 3.75 - totalSalt.value
    }

    // Show how much to reach Good (5g)
    return 5 - totalSalt.value
  })

  const fiberRemaining = computed(() => {
    if (eatenFiberRecommendation.value === 'Very Good') return null

    if (eatenFiberRecommendation.value === 'Good') {
      // Show how much to reach Very Good (25g)
      return 25 - totalFiber.value
    }

    // Show how much to reach Good (18.75g = 75% of 25g)
    return 18.75 - totalFiber.value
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

  const toggleDisplayMode = () => {
    if (displayMode.value === 'good') {
      displayMode.value = 'bad'
      shownBadStat.value = BAD_STAT.SATURATED_FATS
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
    sugarRemaining,
    saturatedFatRemaining,
    saltRemaining,
    fiberRemaining,
    selectedItems,
    displayMode,
    shownBadStat,
    fullyEnteredCosts,
    toggleDisplayMode,
    savedProfile,
    bmr,
    pal,
    tdee,
    proteinGoal,
    fiberGoal,
    proteinGoalOverride,
  }
}
