<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useDateNavigation } from '@/composables/useDateNavigation'
import { createOrUpdateFoodEntry } from '@/utils/food'
import { useFoodEntries } from '@/composables/useFoodEntries'
import type { FoodSuggestion, NutritionData, SavedFoodEntry } from '@/types'
import Input from './base/Input.vue'
import BarcodeScanner from './BarcodeScanner.vue'
import { FOODS } from '@/utils/fooditems'
import IconScanBarcode from '~icons/lucide/scan-barcode'

const {
  foodEntries,
  addEntry,
  editMode,
  editingEntry,
  selectedItems,
  todaysEntries,
} = useFoodEntries()
const { currentDateString } = useDateNavigation()

const foodName = ref('')
const proteinPer100g = ref('')
const amountEaten = ref('')
const kcalPer100g = ref('')
const fiberPer100g = ref('')
const showSuggestions = ref(false)
const selectedSuggestionIndex = ref(-1)
const showScanner = ref(false)
const scanError = ref<string | null>(null)

watch(currentDateString, () => {
  if (editMode.value === 'edit' || editMode.value === 'group') {
    resetForm()
    editMode.value = 'save'
  }
})

watch(editingEntry, (newVal) => {
  if (!newVal && editMode.value === 'edit') {
    resetForm()
    editMode.value = 'save'
  }
})

const foodSuggestions = computed<FoodSuggestion[]>(() => {
  if (!foodName.value.trim() || !showSuggestions.value) return []

  const query = foodName.value.toLowerCase().trim()

  const uniqueFoods = new Map<string, FoodSuggestion>()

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
        })
      }
    }
  }

  const foods = Array.from(uniqueFoods.values())

  const exactMatches = foods.filter((food) => food.name.toLowerCase().startsWith(query))
  const similarMatches = foods.filter(
    (food) => food.name.toLowerCase().includes(query) && !food.name.toLowerCase().startsWith(query),
  )
  const defaultMatches = Object.entries(FOODS)
    .filter(([name]) => {
      const lowerName = name.toLowerCase()
      return (
        lowerName.includes(query) &&
        !exactMatches.some((food) => food.name.toLowerCase() === lowerName) &&
        !similarMatches.some((food) => food.name.toLowerCase() === lowerName)
      )
    })
    .map(([name, data]) => ({
      name,
      proteinPer100g: data.prot,
      kcalPer100g: data.kcal,
      saturatedFatsPer100g: data.sFat,
      sugarsPer100g: data.sugar,
      fiberPer100g: data.fiber,
      saltPer100g: 0,
      amount: 100,
      isMilkMode: false,
    }))
  return [...exactMatches, ...similarMatches, ...defaultMatches].slice(0, 5)
})

function resetForm() {
  foodName.value = ''
  proteinPer100g.value = ''
  kcalPer100g.value = ''
  fiberPer100g.value = ''
  amountEaten.value = ''
  showSuggestions.value = false
  selectedSuggestionIndex.value = -1
}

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
        if (suggestion) selectSuggestion(suggestion)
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
  fiberPer100g.value = suggestion.fiberPer100g?.toString() || ''
  amountEaten.value = suggestion.amount.toString()
  showSuggestions.value = false
  selectedSuggestionIndex.value = -1
}

function addFood() {
  const result = createOrUpdateFoodEntry({
    name: foodName.value,
    proteinPer100g: proteinPer100g.value,
    amountEaten: amountEaten.value,
    kcalPer100g: kcalPer100g.value,
    fiberPer100g: fiberPer100g.value,
    isMilkMode: false,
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

  if (foodEntries.value[oldDate]?.[oldId]) {
    delete foodEntries.value[oldDate][oldId]
  }

  const result = createOrUpdateFoodEntry({
    name: foodName.value,
    proteinPer100g: proteinPer100g.value,
    amountEaten: amountEaten.value,
    kcalPer100g: kcalPer100g.value,
    fiberPer100g: fiberPer100g.value,
    isMilkMode: false,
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

  let totalProtein = 0
  let totalKcal = 0
  let totalFiber = 0
  let totalAmount = 0

  const selectedEntriesArray = todaysEntries.value.filter(([id]) => selectedItems.value.has(id))

  for (const [_id, entry] of selectedEntriesArray) {
    const milkNormalizedAmountEaten = entry.isMilkMode
      ? entry.amountEaten / 1.03
      : entry.amountEaten
    totalProtein += (entry.proteinPer100g * milkNormalizedAmountEaten) / 100
    totalKcal += ((entry.kcalPer100g ?? 0) * milkNormalizedAmountEaten) / 100
    totalFiber += ((entry.fiberPer100g ?? 0) * milkNormalizedAmountEaten) / 100
    totalAmount += entry.amountEaten
  }

  const groupedIds = Array.from(selectedItems.value)
  const newEntry: SavedFoodEntry = {
    name: foodName.value,
    proteinPer100g: (totalProtein / totalAmount) * 100,
    kcalPer100g: (totalKcal / totalAmount) * 100 || undefined,
    fiberPer100g: (totalFiber / totalAmount) * 100 || undefined,
    amountEaten: totalAmount,
    date: currentDateString.value,
    isMilkMode: false,
    isGroup: true,
    groupedItemIds: groupedIds,
  }

  const id = Date.now().toString()
  addEntry(id, newEntry)

  for (const selectedId of selectedItems.value) {
    const entry = foodEntries.value[currentDateString.value]?.[selectedId]
    if (entry) entry.isGrouped = true
  }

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
    fiberPer100g.value = editingEntry.value.fiberPer100g?.toString() || ''
    amountEaten.value = editingEntry.value.amountEaten.toString()
  }
})

function handleSelectSuggestion(suggestion: FoodSuggestion) {
  selectSuggestion(suggestion)
}

function handleScanDetected(data: NutritionData) {
  showScanner.value = false
  scanError.value = null
  foodName.value = data.brand ? `${data.name} (${data.brand})` : data.name
  proteinPer100g.value = data.proteinPer100g.toString()
  kcalPer100g.value = data.kcalPer100g?.toString() ?? ''
  fiberPer100g.value = data.fiberPer100g?.toString() ?? ''
  amountEaten.value = '100'
}

function handleScanNotFound(barcode: string) {
  showScanner.value = false
  scanError.value = `No product found for barcode ${barcode}`
  setTimeout(() => (scanError.value = null), 3000)
}

defineExpose({
  clearForm: () => {
    resetForm()
    if (editMode.value !== 'save') {
      editMode.value = 'save'
    }
  },
})
</script>

<template>
  <div class="food-form-container">
    <BarcodeScanner
      v-if="showScanner"
      class="mb-2"
      @detected="handleScanDetected"
      @not-found="handleScanNotFound"
    />

    <p
      v-if="scanError"
      class="mb-2 text-center text-sm"
      style="color: rgba(255, 255, 255, 0.75)"
    >
      {{ scanError }}
    </p>

    <div v-if="editMode !== 'profile'" class="flex gap-1">
      <div class="flex-1">
        <Input
          id="suggestion"
          v-model="foodName"
          :food-suggestions="foodSuggestions"
          label="Food"
          placeholder="Product name"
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
            <span class="text-sm">{{ suggestion.proteinPer100g }}g prot</span>
          </template>
        </Input>
      </div>
      <Input
        v-if="editMode !== 'group'"
        id="kcal"
        class="flex-[0_0_4.5rem]"
        label="kcal/g"
        v-model="kcalPer100g"
        placeholder="92"
        @keyup.enter="addFood"
        @focus="($event.target as HTMLInputElement).select()"
      />
      <Input
        v-if="editMode !== 'group'"
        id="fiber"
        class="flex-[0_0_4.5rem]"
        label="fiber/g"
        v-model="fiberPer100g"
        placeholder="3.2"
        @keyup.enter="addFood"
        @focus="($event.target as HTMLInputElement).select()"
      />
      <Input
        v-if="editMode !== 'group'"
        id="protein"
        class="flex-[0_0_4.5rem]"
        label="prot/g"
        v-model="proteinPer100g"
        placeholder="12"
        @keyup.enter="addFood"
        @focus="($event.target as HTMLInputElement).select()"
      />
      <Input
        v-if="editMode !== 'group'"
        id="amount"
        class="flex-[0_0_4.5rem]"
        label="total g"
        v-model="amountEaten"
        placeholder="250"
        @keyup.enter="addFood"
        @focus="($event.target as HTMLInputElement).select()"
      />
    </div>

    <div class="mt-2 flex items-center gap-2">
      <button
        @mousedown="handleSubmit"
        class="h-12 flex-1 cursor-pointer py-2 text-lg font-black uppercase transition-opacity focus:outline-none active:opacity-50"
        style="color: white; background: rgba(0,0,0,0.15); border-radius: 0.75rem"
      >
        {{ buttonText }}
      </button>
      <button
        v-if="editMode === 'save'"
        @mousedown="showScanner = !showScanner"
        class="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center transition-opacity focus:outline-none active:opacity-50"
        :style="{
          color: 'white',
          background: showScanner ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.15)',
          borderRadius: '0.75rem',
        }"
      >
        <IconScanBarcode class="text-xl" />
      </button>
    </div>
  </div>
</template>
