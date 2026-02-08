<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import IconMilk from '~icons/hugeicons/milk-bottle'
import IconGenderFemale from '~icons/hugeicons/female-symbol'
import IconGenderMale from '~icons/hugeicons/male-symbol'
import IconSleeping from '~icons/hugeicons/sleeping'
import IconRunning from '~icons/hugeicons/workout-run'
import IconWeightScale from '~icons/hugeicons/cardiogram-02'
import IconDumbbell from '~icons/hugeicons/body-part-muscle'
import { useDateNavigation } from '@/composables/useDateNavigation'
import { createOrUpdateFoodEntry, DEFAULT_FOODS } from '@/utils/food'
import { useFoodEntries } from '@/composables/useFoodEntries'
import type { FoodSuggestion, SavedFoodEntry } from '@/types'
import Input from './base/Input.vue'
import Slider from './base/Slider.vue'

const { foodEntries, addEntry, editMode, editingEntry, selectedItems, todaysEntries, savedProfile, tdee, proteinGoal } =
  useFoodEntries()
const { currentDateString } = useDateNavigation()

const foodName = ref('')
const proteinPer100g = ref('')
const amountEaten = ref('')
const kcalPer100g = ref('')
const saturatedFatsPer100g = ref('')
const sugarsPer100g = ref('')
const fiberPer100g = ref('')
const saltPer100g = ref('')
const cost = ref('')
const costAmount = ref('')
const isMilkMode = ref(false)
const showSuggestions = ref(false)
const selectedSuggestionIndex = ref(-1)

// Watch for date changes and clear edit mode
watch(currentDateString, () => {
  if (editMode.value === 'edit' || editMode.value === 'group') {
    resetForm()
    editMode.value = 'save'
    console.log(6)
  }
})

// Watch editingEntry to exit edit mode if entry no longer exists
watch(editingEntry, (newVal) => {
  if (!newVal && editMode.value === 'edit') {
    resetForm()
    console.log(1)
    editMode.value = 'save'
  }
})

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
          fiberPer100g: entry.fiberPer100g,
          saltPer100g: entry.saltPer100g,
          amount: entry.amountEaten,
          isMilkMode: entry.isMilkMode || false,
          cost: entry.cost,
          costAmount: entry.costAmount,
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
        fiberPer100g: data.fiberPer100g,
        saltPer100g: data.saltPer100g,
        amount: data.mediumPieceGram,
        isMilkMode: false,
        cost: data.cost,
        costAmount: data.costAmount,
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
  fiberPer100g.value = ''
  saltPer100g.value = ''
  amountEaten.value = ''
  cost.value = ''
  costAmount.value = ''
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
  fiberPer100g.value = suggestion.fiberPer100g?.toString() || ''
  saltPer100g.value = suggestion.saltPer100g?.toString() || ''
  amountEaten.value = suggestion.amount.toString()
  isMilkMode.value = suggestion.isMilkMode // Auto-select the mode
  cost.value = suggestion.cost?.toString() || ''
  costAmount.value = suggestion.costAmount?.toString() || ''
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
    fiberPer100g: fiberPer100g.value,
    saltPer100g: saltPer100g.value,
    cost: cost.value,
    costAmount: costAmount.value,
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
    fiberPer100g: fiberPer100g.value,
    saltPer100g: saltPer100g.value,
    cost: cost.value,
    costAmount: costAmount.value,
    date: oldDate,
    id: oldId,
  })
  if (result) {
    addEntry(result.id, result.entry)
    resetForm()
    editMode.value = 'save'
    console.log(5)
  }
}

function groupFood() {
  if (selectedItems.value.size === 0 || !foodName.value) return

  // Calculate totals from selected items
  let totalProtein = 0
  let totalKcal = 0
  let totalSaturatedFats = 0
  let totalSugars = 0
  let totalFiber = 0
  let totalSalt = 0
  let totalCost = 0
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
    totalFiber += ((entry.fiberPer100g ?? 0) * milkNormalizedAmountEaten) / 100
    totalSalt += ((entry.saltPer100g ?? 0) * milkNormalizedAmountEaten) / 100
    totalAmount += entry.amountEaten

    // Calculate cost contribution
    if (entry.cost && entry.costAmount) {
      totalCost += (entry.amountEaten * entry.cost) / entry.costAmount
    }
  }

  // Create the new grouped entry with per100g values
  const groupedIds = Array.from(selectedItems.value)
  const newEntry: SavedFoodEntry = {
    name: foodName.value,
    proteinPer100g: (totalProtein / totalAmount) * 100,
    kcalPer100g: (totalKcal / totalAmount) * 100 || undefined,
    saturatedFatsPer100g: (totalSaturatedFats / totalAmount) * 100 || undefined,
    sugarsPer100g: (totalSugars / totalAmount) * 100 || undefined,
    fiberPer100g: (totalFiber / totalAmount) * 100 || undefined,
    saltPer100g: (totalSalt / totalAmount) * 100 || undefined,
    amountEaten: totalAmount,
    date: currentDateString.value,
    isMilkMode: false,
    isGroup: true,
    groupedItemIds: groupedIds,
    cost: totalCost > 0 ? (totalCost / totalAmount) * 100 : undefined,
    costAmount: totalCost > 0 ? 100 : undefined,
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
    console.log(4)
}

const buttonText = computed(() => {
  if (editMode.value === 'edit') return 'Edit'
  if (editMode.value === 'group') return 'Group'
  if (editMode.value === 'profile') return 'Save Profile'
  return 'Add'
})

const handleSubmit = () => {
  if (editMode.value === 'edit') {
    editFood()
  } else if (editMode.value === 'group') {
    groupFood()
  } else if (editMode.value === 'profile') {
    editMode.value = 'save'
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
    fiberPer100g.value = editingEntry.value.fiberPer100g?.toString() || ''
    saltPer100g.value = editingEntry.value.saltPer100g?.toString() || ''
    cost.value = editingEntry.value.cost?.toString() || ''
    costAmount.value = editingEntry.value.costAmount?.toString() || ''
    isMilkMode.value = editingEntry.value.isMilkMode || false
  }
})

function handleSelectSuggestion(suggestion: FoodSuggestion) {
  selectSuggestion(suggestion)
}

defineExpose({
  clearForm: () => {
    resetForm()
    if (editMode.value !== 'save') {
    console.log(2)
      editMode.value = 'save'
    }
  },
  isInteractive: (element: HTMLElement) => {
    // Check if element is part of the form
    return element.closest('.food-form-container') !== null
  },
})
</script>

<template>
  <div class="food-form-container">
    <div v-if="editMode !== 'profile'" class="flex">
      <div class="flex-1">
        <Input
          id="suggestion"
          v-model="foodName"
          :food-suggestions="foodSuggestions"
          label="Title"
          placeholder="Product Company 0.1%"
          class="w-full"
          left-aligned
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
      <Input
        v-if="editMode !== 'group'"
        id="kcal"
        class="flex-[0_0_4.5rem]"
        :label="isMilkMode ? 'kcal/ml' : 'kcal/g'"
        v-model="kcalPer100g"
        placeholder="92kcal"
        @keyup.enter="addFood"
        @focus="$event.target.select()"
      />
      <Input
        v-if="editMode !== 'group'"
        id="amount"
        class="flex-[0_0_4.5rem]"
        label="Total"
        v-model="amountEaten"
        placeholder="250g"
        @keyup.enter="addFood"
        @focus="$event.target.select()"
      />
      <Input
        v-if="editMode !== 'group'"
        id="cost"
        class="flex-[0_0_4rem]"
        v-model="cost"
        label="€"
        :placeholder="isMilkMode ? '3.4' : '12.6'"
        @focus="$event.target.select()"
      />
      <Input
        v-if="editMode !== 'group'"
        id="cost_amount"
        class="flex-[0_0_4rem]"
        v-model="costAmount"
        label="€amt"
        :placeholder="isMilkMode ? '3.4' : '12.6'"
        @focus="$event.target.select()"
      />
      <button
        v-if="editMode !== 'group'"
        @mousedown="toggleMilkMode"
        :class="[
          'flex h-12 flex-[0_0_3rem] cursor-pointer items-center justify-center transition-opacity focus:outline-none',
        ]"
        :style="{
          background: isMilkMode ? 'hsl(123, 39%, 64%)' : 'transparent',
          color: isMilkMode ? 'white' : '#333',
          opacity: isMilkMode ? '1' : '0.6',
        }"
        type="button"
      >
        <IconMilk
          class="h-6 w-6 transition-transform duration-300 ease-quick"
          :class="{ 'rotate-30': isMilkMode }"
        />
      </button>
    </div>

    <div class="mb-2 flex items-center gap-1 md:mb-6" v-if="editMode === 'save' || editMode === 'edit'">
      <Input
        id="satfat"
        v-model="saturatedFatsPer100g"
        :label="isMilkMode ? 'SFats/ml' : 'SFats/g'"
        placeholder="0.4g"
        @keyup.enter="addFood"
        @focus="$event.target.select()"
      />
      <Input
        id="sugars"
        v-model="sugarsPer100g"
        :label="isMilkMode ? 'Sug/ml' : 'Sug/g'"
        placeholder="2.3g"
        @keyup.enter="addFood"
        @focus="$event.target.select()"
      />
      <Input
        id="fiber"
        v-model="fiberPer100g"
        :label="isMilkMode ? 'Fiber/ml' : 'Fiber/g'"
        :placeholder="isMilkMode ? '3.4' : '12.6'"
        @keyup.enter="addFood"
        @focus="$event.target.select()"
      />
      <Input
        id="protein"
        v-model="proteinPer100g"
        :label="isMilkMode ? 'Prot/ml' : 'Prot/g'"
        :placeholder="isMilkMode ? '3.4' : '12.6'"
        @keyup.enter="addFood"
        @focus="$event.target.select()"
      />
      <Input
        id="salt"
        v-model="saltPer100g"
        :label="isMilkMode ? 'Salt/ml' : 'Salt/g'"
        :placeholder="isMilkMode ? '3.4' : '12.6'"
        @keyup.enter="addFood"
        @focus="$event.target.select()"
      />
    </div>
    <div v-else-if="editMode === 'profile'" class="flex flex-col gap-4">
      <div class="flex gap-4">
        <Input
          id="weight"
          v-model="savedProfile.weight"
          label="Weight (kg)"
          placeholder="70"
          type="number"
        />
        <Input
          id="height"
          v-model="savedProfile.height"
          label="Height (cm)"
          placeholder="170"
          type="number"
        />
        <Input
          id="age"
          v-model="savedProfile.age"
          label="Age"
          placeholder="30"
          type="number"
        />
      </div>
      <Slider
        v-model="savedProfile.gender"
        :min="0"
        :max="1"
        :step="0.01"
        left-label="female"
        right-label="male"
        :show-value="false"
      >
        <template #left-icon>
          <IconGenderFemale class="text-lg" />
        </template>
        <template #right-icon>
          <IconGenderMale class="text-lg" />
        </template>
      </Slider>
      <Slider
        v-model="savedProfile.activity"
        :min="0"
        :max="1"
        :step="0.01"
        left-label="sedentary"
        right-label="active"
        :show-value="false"
      >
        <template #left-icon>
          <IconSleeping class="text-lg" />
        </template>
        <template #right-icon>
          <IconRunning class="text-lg" />
        </template>
      </Slider>
      <Slider
        v-model="savedProfile.goal"
        :min="0"
        :max="1"
        :step="0.01"
        left-label="cardio"
        right-label="muscle"
        :show-value="false"
      >
        <template #left-icon>
          <IconWeightScale class="text-lg" />
        </template>
        <template #right-icon>
          <IconDumbbell class="text-lg" />
        </template>
      </Slider>
      <div class="text-center">
        <p>TDEE: {{ tdee.toFixed(0) }} kcal/day</p>
        <p>Protein Goal: {{ proteinGoal.toFixed(1) }} g/day</p>
      </div>
    </div>
    <div class="mt-2 flex items-center gap-2">
      <button
        @mousedown="handleSubmit"
        class="h-12 flex-1 transform cursor-pointer py-2 text-lg font-black text-white uppercase transition-opacity focus:outline-none active:opacity-90"
        style="background: hsl(123, 39%, 57%); border-radius: 0.75rem"
      >
        {{ buttonText }}
      </button>
    </div>
  </div>
</template>
