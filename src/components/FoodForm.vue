<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import IconMilk from '~icons/hugeicons/milk-bottle'
import { useDateNavigation } from '@/composables/useDateNavigation'
import { createOrUpdateFoodEntry, DEFAULT_FOODS } from '@/utils/food'
import { useFoodEntries } from '@/composables/useFoodEntries'
import type { FoodSuggestion, SavedFoodEntry } from '@/types'
import Input from './base/Input.vue'

const { foodEntries, addEntry, editMode, editingEntry, selectedItems, todaysEntries } =
  useFoodEntries()
const { currentDateString } = useDateNavigation()

const foodName = ref('')
const proteinPer100g = ref('')
const amountEaten = ref('')
const kcalPer100g = ref('')
const saturatedFatsPer100g = ref('')
const sugarsPer100g = ref('')
const isMilkMode = ref(false)
const showSuggestions = ref(false)
const selectedSuggestionIndex = ref(-1)

const foodSuggestions = computed<FoodSuggestion[]>(() => {
  if (!foodName.value.trim() || !showSuggestions.value) return []

  const query = foodName.value.toLowerCase().trim()

  // Get unique foods with their most common amount and mode
  const uniqueFoods = new Map<string, FoodSuggestion>()

  // Iterate through dates in reverse to prioritize more recent entries
  const dates = Object.keys(foodEntries.value).sort().reverse()

  for (const date of dates) {
    const entriesForDate = foodEntries.value[date]
    if (!entriesForDate) continue

    for (const [_id, entry] of Object.entries(entriesForDate)) {
      const key = entry.name.toLowerCase()
      if (!uniqueFoods.has(key)) {
        uniqueFoods.set(key, {
          name: entry.name,
          proteinPer100g: entry.proteinPer100g,
          kcalPer100g: entry.kcalPer100g,
          saturatedFatsPer100g: entry.saturatedFatsPer100g,
          sugarsPer100g: entry.sugarsPer100g,
          amount: entry.amountEaten,
          isMilkMode: entry.isMilkMode || false,
        })
      }
    }
  }

  const foods = Array.from(uniqueFoods.values())

  const exactMatches = foods.filter((food) => food.name.toLowerCase().startsWith(query))
  const similarMatches = foods.filter(
    (food) => food.name.toLowerCase().includes(query) && !food.name.toLowerCase().startsWith(query),
  )
  const defaultMatches = Object.entries(DEFAULT_FOODS)
    .filter(([name]) => {
      const lowerName = name.toLowerCase()
      return (
        lowerName.includes(query) &&
        !exactMatches.some((food) => food.name.toLowerCase() === lowerName) &&
        !similarMatches.some((food) => food.name.toLowerCase() === lowerName)
      )
    })
    .map(([name, data]) => {
      return {
        name,
        proteinPer100g: data.proteinPer100g,
        kcalPer100g: data.kcal,
        saturatedFatsPer100g: data.saturatedFatsPer100g,
        sugarsPer100g: data.sugarsPer100g,
        amount: data.mediumPieceGram,
        isMilkMode: false,
      }
    })
  return [...exactMatches, ...similarMatches, ...defaultMatches].slice(0, 5)
})

function toggleMilkMode() {
  isMilkMode.value = !isMilkMode.value
}

function resetForm() {
  foodName.value = ''
  proteinPer100g.value = ''
  kcalPer100g.value = ''
  saturatedFatsPer100g.value = ''
  sugarsPer100g.value = ''
  amountEaten.value = ''
  isMilkMode.value = false // Turn off milk mode after adding
  showSuggestions.value = false
  selectedSuggestionIndex.value = -1
}

// Autocomplete functions
function handleFoodNameInput() {
  showSuggestions.value = foodName.value.trim().length > 0
  selectedSuggestionIndex.value = -1
}

function handleFoodNameKeydown(event: KeyboardEvent) {
  if (!showSuggestions.value || foodSuggestions.value.length === 0) return

  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      selectedSuggestionIndex.value = Math.min(
        selectedSuggestionIndex.value + 1,
        foodSuggestions.value.length - 1,
      )
      break
    case 'ArrowUp':
      event.preventDefault()
      selectedSuggestionIndex.value = Math.max(selectedSuggestionIndex.value - 1, -1)
      break
    case 'Enter':
      if (selectedSuggestionIndex.value >= 0) {
        event.preventDefault()
        const suggestion = foodSuggestions.value[selectedSuggestionIndex.value]
        if (suggestion) {
          selectSuggestion(suggestion)
        }
      }
      break
    case 'Escape':
      showSuggestions.value = false
      selectedSuggestionIndex.value = -1
      break
  }
}

function hideSuggestions() {
  setTimeout(() => {
    showSuggestions.value = false
    selectedSuggestionIndex.value = -1
  }, 300)
}

function selectSuggestion(suggestion: FoodSuggestion) {
  foodName.value = suggestion.name
  proteinPer100g.value = suggestion.proteinPer100g.toString()
  kcalPer100g.value = suggestion.kcalPer100g?.toString() || ''
  saturatedFatsPer100g.value = suggestion.saturatedFatsPer100g?.toString() || ''
  sugarsPer100g.value = suggestion.sugarsPer100g?.toString() || ''
  amountEaten.value = suggestion.amount.toString()
  isMilkMode.value = suggestion.isMilkMode // Auto-select the mode
  showSuggestions.value = false
  selectedSuggestionIndex.value = -1
}

function addFood() {
  const result = createOrUpdateFoodEntry({
    name: foodName.value,
    proteinPer100g: proteinPer100g.value,
    amountEaten: amountEaten.value,
    kcalPer100g: kcalPer100g.value,
    saturatedFatsPer100g: saturatedFatsPer100g.value,
    sugarsPer100g: sugarsPer100g.value,
    isMilkMode: isMilkMode.value,
    date: currentDateString.value,
  })

  if (result) {
    addEntry(result.id, result.entry)
    resetForm()
  }
}

function editFood() {
  if (!editingEntry.value) return

  const oldDate = editingEntry.value.date
  const oldId = editingEntry.value.id

  // Delete the old entry
  if (foodEntries.value[oldDate]?.[oldId]) {
    delete foodEntries.value[oldDate][oldId]
  }

  const result = createOrUpdateFoodEntry({
    name: foodName.value,
    proteinPer100g: proteinPer100g.value,
    amountEaten: amountEaten.value,
    kcalPer100g: kcalPer100g.value,
    isMilkMode: isMilkMode.value,
    saturatedFatsPer100g: saturatedFatsPer100g.value,
    sugarsPer100g: sugarsPer100g.value,
    date: oldDate,
    id: oldId,
  })
  if (result) {
    addEntry(result.id, result.entry)
    resetForm()
    editMode.value = 'save'
  }
}

function groupFood() {
  if (selectedItems.value.size === 0 || !foodName.value) return

  // Calculate totals from selected items
  let totalProtein = 0
  let totalKcal = 0
  let totalSaturatedFats = 0
  let totalSugars = 0
  let totalAmount = 0

  const selectedEntriesArray = todaysEntries.value.filter(([id]) => selectedItems.value.has(id))

  for (const [_id, entry] of selectedEntriesArray) {
    const milkNormalizedAmountEaten = entry.isMilkMode
      ? entry.amountEaten / 1.03
      : entry.amountEaten
    totalProtein += (entry.proteinPer100g * milkNormalizedAmountEaten) / 100
    totalKcal += ((entry.kcalPer100g ?? 0) * milkNormalizedAmountEaten) / 100
    totalSaturatedFats += ((entry.saturatedFatsPer100g ?? 0) * milkNormalizedAmountEaten) / 100
    totalSugars += ((entry.sugarsPer100g ?? 0) * milkNormalizedAmountEaten) / 100
    totalAmount += entry.amountEaten
  }

  // Create the new grouped entry with per100g values
  const groupedIds = Array.from(selectedItems.value)
  const newEntry: SavedFoodEntry = {
    name: foodName.value,
    proteinPer100g: (totalProtein / totalAmount) * 100,
    kcalPer100g: (totalKcal / totalAmount) * 100 || undefined,
    saturatedFatsPer100g: (totalSaturatedFats / totalAmount) * 100 || undefined,
    sugarsPer100g: (totalSugars / totalAmount) * 100 || undefined,
    amountEaten: totalAmount,
    date: currentDateString.value,
    isMilkMode: false,
    isGroup: true,
    groupedItemIds: groupedIds,
  }

  const id = Date.now().toString()
  addEntry(id, newEntry)

  // Mark all selected items as grouped
  for (const selectedId of selectedItems.value) {
    const entry = foodEntries.value[currentDateString.value]?.[selectedId]
    if (entry) {
      entry.isGrouped = true
    }
  }

  // Clear selection and reset form
  selectedItems.value.clear()
  resetForm()
  editMode.value = 'save'
}

const buttonText = computed(() => {
  if (editMode.value === 'edit') return 'Edit'
  if (editMode.value === 'group') return 'Group'
  return 'Add'
})

const handleSubmit = () => {
  if (editMode.value === 'edit') {
    editFood()
  } else if (editMode.value === 'group') {
    groupFood()
  } else {
    addFood()
  }
}

watch(editMode, (newVal) => {
  if (newVal === 'edit' && editingEntry.value) {
    foodName.value = editingEntry.value.name
    proteinPer100g.value = editingEntry.value.proteinPer100g.toString()
    kcalPer100g.value = editingEntry.value.kcalPer100g?.toString() || ''
    amountEaten.value = editingEntry.value.amountEaten.toString()
    saturatedFatsPer100g.value = editingEntry.value.saturatedFatsPer100g?.toString() || ''
    sugarsPer100g.value = editingEntry.value.sugarsPer100g?.toString() || ''
    isMilkMode.value = editingEntry.value.isMilkMode || false
  }
})

function handleSelectSuggestion(suggestion: FoodSuggestion) {
  selectSuggestion(suggestion)
}
</script>

<template>
  <div>
    <div class="flex">
      <div class="flex-1">
        <Input
          id="suggestion"
          v-model="foodName"
          :food-suggestions="foodSuggestions"
          label="Title"
          placeholder="Product Company 0.1%"
          class="w-full"
          @input="handleFoodNameInput"
          @keydown="handleFoodNameKeydown"
          @blur="hideSuggestions"
          @keyup.enter="addFood"
          @select-suggestion="handleSelectSuggestion"
        >
          <template #suggestion-content="{ suggestion }">
            <span class="font-medium">{{ suggestion.name }}</span>
            <span class="text-sm">{{ suggestion.proteinPer100g }}g</span>
          </template>
        </Input>
      </div>
      <button
        v-if="editMode !== 'group'"
        @mousedown="toggleMilkMode"
        :class="[
          'flex h-12 flex-[0_0_3rem] cursor-pointer items-center justify-center focus:outline-none',
          isMilkMode ? 'bg-gray-300' : 'text-muted',
        ]"
        type="button"
      >
        <IconMilk
          class="h-6 w-6 transition-transform duration-300 ease-quick"
          :class="{ 'rotate-[30deg]': isMilkMode }"
        />
      </button>
    </div>

    <div class="mb-2 flex items-center gap-0 md:mb-6" v-if="editMode !== 'group'">
      <Input
        id="protein"
        v-model="proteinPer100g"
        :label="isMilkMode ? 'Pr/100ml' : 'Pr/100g'"
        :placeholder="isMilkMode ? '3.4' : '12.6'"
        inputmode="decimal"
        @keyup.enter="addFood"
        @focus="$event.target.select()"
      />
      <div class="h-4 border-l border-neutral-200"></div>
      <Input
        id="satfat"
        v-model="saturatedFatsPer100g"
        :label="isMilkMode ? 'Sat. Fat/100ml' : 'Sat. Fat/100g'"
        :placeholder="isMilkMode ? '0.4' : '5.6'"
        inputmode="decimal"
        @keyup.enter="addFood"
        @focus="$event.target.select()"
      />
      <div class="h-4 border-l border-neutral-200"></div>
      <Input
        id="sugars"
        v-model="sugarsPer100g"
        :label="isMilkMode ? 'Sugar/100ml' : 'Sugar/100g'"
        placeholder="700"
        inputmode="decimal"
        @keyup.enter="addFood"
        @focus="$event.target.select()"
      />
      <div class="h-4 border-l border-neutral-200"></div>
      <Input
        id="kcal"
        v-model="kcalPer100g"
        :label="isMilkMode ? 'kcal/100ml' : 'kcal/100g'"
        placeholder="700"
        inputmode="decimal"
        @keyup.enter="addFood"
        @focus="$event.target.select()"
      />
      <div class="h-4 border-l border-neutral-200"></div>
      <Input
        id="amount"
        v-model="amountEaten"
        label="Total (g)"
        inputmode="decimal"
        placeholder="250"
        @keyup.enter="addFood"
        @focus="$event.target.select()"
      />
    </div>
    <div class="flex items-center gap-2">
      <button
        @mousedown="handleSubmit"
        class="h-11 flex-1 transform cursor-pointer bg-[#4962fd] py-2 font-light text-white uppercase hover:scale-[1.02] focus:outline-none"
        :class="{ 'mt-2': editMode }"
      >
        {{ buttonText }}
      </button>
    </div>
  </div>
</template>
