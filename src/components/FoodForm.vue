<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useOpenFoodFacts } from '@/composables/useOpenFoodFacts'
import { useFoodEntries } from '@/composables/useFoodEntries'
import { useProfile } from '@/composables/useProfile'
import { calcMathExpr } from '@/utils/math'
import { FOODS } from '@/utils/fooditems'
import { MEALS, mealForEntry, mealForTime } from '@/utils/meal'
import type { FoodEntry, FoodEntryDraft, Meal, NutritionData } from '@/types'
import BarcodeScanner from './BarcodeScanner.vue'
import ModalSheet from './ui/ModalSheet.vue'
import AppButton from './ui/AppButton.vue'
import FormLabel from './ui/FormLabel.vue'
import FormInput from './ui/FormInput.vue'
import NutrInput from './ui/NutrInput.vue'
import ErrorBanner from './ui/ErrorBanner.vue'
import IconButton from './ui/IconButton.vue'
import { segmentClass, segmentedClass } from './ui/classes'
import IcnScan from '~icons/lucide/scan-barcode'

interface EditingEntry extends Partial<FoodEntry> {
  id: string
}

const props = defineProps<{
  editingEntry?: EditingEntry | null
  initialBarcode?: string | null
}>()
const emit = defineEmits<{
  save: [data: FoodEntryDraft]
  close: []
}>()

const { allEntries, totalProtein, totalKcal, totalFiber, totalCarbs, totalFat } = useFoodEntries()
const { tdee, proteinGoal, fiberGoal, carbsGoal, fatGoal } = useProfile()

const name = ref('')
const amountStr = ref('100')
const proteinPer100g = ref('')
const kcalPer100g = ref('')
const fiberPer100g = ref('')
const carbsPer100g = ref('')
const fatPer100g = ref('')
const amountInput = ref<{ focus: () => void } | null>(null)
const showScanner = ref(false)
const suggestionsOpen = ref(false)
const meal = ref<Meal>(mealForTime(new Date()))
const lastAmountAutoFilled = ref(false)
const scanError = ref<string | null>(null)

watch(
  () => props.editingEntry,
  (e) => {
    scanError.value = null
    if (e) {
      name.value = e.name ?? ''
      proteinPer100g.value = e.proteinPer100g != null ? String(e.proteinPer100g) : ''
      kcalPer100g.value = e.kcalPer100g != null ? String(e.kcalPer100g) : ''
      fiberPer100g.value = e.fiberPer100g != null ? String(e.fiberPer100g) : ''
      carbsPer100g.value = e.carbsPer100g != null ? String(e.carbsPer100g) : ''
      fatPer100g.value = e.fatPer100g != null ? String(e.fatPer100g) : ''
      meal.value = mealForEntry(e.id, e.meal)
      amountStr.value = e.amountEaten != null ? String(e.amountEaten) : '100'
    } else {
      name.value = ''
      amountStr.value = '100'
      proteinPer100g.value = ''
      kcalPer100g.value = ''
      fiberPer100g.value = ''
      carbsPer100g.value = ''
      fatPer100g.value = ''
      meal.value = mealForTime(new Date())
      lastAmountAutoFilled.value = false
    }
  },
  { immediate: true },
)

// Pre-fill amount from the last entry with the same name
watch(name, (n) => {
  if (props.editingEntry) return
  const nl = n.trim().toLowerCase()
  const last = allEntries.value
    .filter((e) => e.name.toLowerCase() === nl)
    .sort((a, b) => b.date.localeCompare(a.date))[0]
  if (last) {
    amountStr.value = String(last.amountEaten)
    lastAmountAutoFilled.value = true
  } else if (lastAmountAutoFilled.value) {
    amountStr.value = '100'
    lastAmountAutoFilled.value = false
  }
})

const goalHintsText = computed(() => {
  const hints = goalHints.value
  if (hints.length === 0) return ''
  const [first, ...rest] = hints
  if (!first) return ''
  let text = `You need ${first.grams}g to reach ${first.label} goals`
  if (rest.length > 0)
    text += ` (${rest.map((h) => `${h.grams}g for ${h.label}`).join(' and ')} goals)`
  return text
})

const goalHints = computed(() => {
  const hints: { label: string; grams: number }[] = []
  const protein = parseFloat(proteinPer100g.value)
  const kcal = parseFloat(kcalPer100g.value)
  const fiber = parseFloat(fiberPer100g.value)
  const carbs = parseFloat(carbsPer100g.value)
  const fat = parseFloat(fatPer100g.value)
  if (protein > 0 && proteinGoal.value - totalProtein.value > 0)
    hints.push({ label: 'PRO', grams: Math.round(((proteinGoal.value - totalProtein.value) / protein) * 100) })
  if (kcal > 0 && tdee.value - totalKcal.value > 0)
    hints.push({ label: 'KCAL', grams: Math.round(((tdee.value - totalKcal.value) / kcal) * 100) })
  if (fiber > 0 && fiberGoal.value - totalFiber.value > 0)
    hints.push({ label: 'FIB', grams: Math.round(((fiberGoal.value - totalFiber.value) / fiber) * 100) })
  if (carbs > 0 && carbsGoal.value - totalCarbs.value > 0)
    hints.push({ label: 'CARB', grams: Math.round(((carbsGoal.value - totalCarbs.value) / carbs) * 100) })
  if (fat > 0 && fatGoal.value - totalFat.value > 0)
    hints.push({ label: 'FAT', grams: Math.round(((fatGoal.value - totalFat.value) / fat) * 100) })
  return hints
})

const amountResolved = computed(() => {
  const v = calcMathExpr(amountStr.value)
  const raw = parseFloat(amountStr.value)
  return isNaN(v) || v === raw ? null : v
})

// BUG-02/03: suggestions from past entries (recency-first) + built-in DB (exact-match ranking)
const suggestions = computed(() => {
  const q = name.value.trim().toLowerCase()
  if (q.length < 2) return []

  type Sug = { name: string; prot: number; kcal: number; fiber: number; carb: number; fat: number; date?: string }

  const rankOf = (n: string) => {
    const nl = n.toLowerCase()
    if (nl === q) return 0
    if (nl.startsWith(q)) return 1
    return 2
  }

  // Past entries: deduplicate by name, keep most recent
  const pastMap = new Map<string, FoodEntry>()
  for (const e of allEntries.value) {
    const key = e.name.toLowerCase()
    if (!key.includes(q)) continue
    const existing = pastMap.get(key)
    if (!existing || e.date > existing.date) pastMap.set(key, e)
  }

  const past: Sug[] = [...pastMap.values()]
    .map((e) => ({
      name: e.name,
      prot: e.proteinPer100g,
      kcal: e.kcalPer100g ?? 0,
      fiber: e.fiberPer100g ?? 0,
      carb: e.carbsPer100g ?? 0,
      fat: e.fatPer100g ?? 0,
      date: e.date,
    }))
    .sort((a, b) => rankOf(a.name) - rankOf(b.name) || (b.date ?? '').localeCompare(a.date ?? ''))

  const pastKeys = new Set(pastMap.keys())

  const db: Sug[] = Object.entries(FOODS)
    .filter(([n]) => n.toLowerCase().includes(q) && !pastKeys.has(n.toLowerCase()))
    .map(([n, v]) => ({ name: n, prot: v.prot, kcal: v.kcal, fiber: v.fiber, carb: v.carb, fat: v.fat }))
    .sort((a, b) => rankOf(a.name) - rankOf(b.name))

  return [...past, ...db].slice(0, 8)
})

function applySuggestion(s: { name: string; prot: number; kcal: number; fiber: number; carb: number; fat: number }) {
  name.value = s.name
  proteinPer100g.value = String(s.prot)
  kcalPer100g.value = String(s.kcal)
  fiberPer100g.value = String(s.fiber)
  carbsPer100g.value = String(s.carb)
  fatPer100g.value = String(s.fat)
  suggestionsOpen.value = false
  nextTick(() => amountInput.value?.focus())
}

function hideSuggestions() {
  setTimeout(() => {
    suggestionsOpen.value = false
  }, 150)
}

const { loading: barcodeLoading, fetchByBarcode } = useOpenFoodFacts()

// BUG-01: show error on failed barcode lookup
async function onBarcodeScan(barcode: string) {
  showScanner.value = false
  scanError.value = null
  const data = await fetchByBarcode(barcode)
  if (data) applyNutrition(data)
  else scanError.value = 'Product not found. Enter details manually or scan again.'
}

// Opened from the quick-scan button: look up the scanned barcode right away.
if (props.initialBarcode) onBarcodeScan(props.initialBarcode)

function applyNutrition(data: NutritionData) {
  name.value = data.brand ? `${data.name} (${data.brand})` : data.name
  proteinPer100g.value = String(data.proteinPer100g)
  if (data.kcalPer100g != null) kcalPer100g.value = String(data.kcalPer100g)
  if (data.fiberPer100g != null) fiberPer100g.value = String(data.fiberPer100g)
  if (data.carbsPer100g != null) carbsPer100g.value = String(data.carbsPer100g)
  if (data.fatPer100g != null) fatPer100g.value = String(data.fatPer100g)
  nextTick(() => amountInput.value?.focus())
}

function submit() {
  const protein = parseFloat(proteinPer100g.value)
  if (isNaN(protein)) return
  emit('save', {
    id: props.editingEntry?.id,
    name: name.value,
    amountStr: amountStr.value,
    proteinPer100g: protein,
    kcalPer100g: parseFloat(kcalPer100g.value) || undefined,
    fiberPer100g: parseFloat(fiberPer100g.value) || undefined,
    carbsPer100g: parseFloat(carbsPer100g.value) || undefined,
    fatPer100g: parseFloat(fatPer100g.value) || undefined,
    meal: meal.value,
  })
}
</script>

<template>
  <ModalSheet
    :title="editingEntry ? 'Edit Food' : 'Add Food'"
    full-height
    @close="emit('close')"
  >
    <div class="overflow-y-auto flex-1">
      <div class="px-5 py-5 space-y-5">

        <!-- Food name -->
        <div class="relative">
          <FormLabel class="mb-2">Food Name</FormLabel>
          <div class="flex items-center gap-2">
            <FormInput
              v-model="name"
              class="flex-1"
              placeholder="e.g. Avocado"
              autofocus
              @focus="suggestionsOpen = true"
              @blur="hideSuggestions"
            />
            <IconButton variant="outlined" aria-label="Scan barcode" @click="showScanner = true">
              <IcnScan class="size-4" />
            </IconButton>
          </div>

          <div
            v-if="suggestionsOpen && suggestions.length > 0"
            class="absolute top-full inset-x-0 z-10 mt-1 max-h-60 overflow-y-auto rounded-lg border border-foreground/10 bg-popover p-1 text-popover-foreground shadow-md"
          >
            <button
              v-for="s in suggestions"
              :key="s.name"
              class="w-full rounded-md px-2.5 py-2 text-left transition-colors duration-100 hover:bg-accent active:bg-accent"
              @mousedown.prevent="applySuggestion(s)"
            >
              <div class="text-sm font-medium truncate">{{ s.name }}</div>
              <div class="text-xs text-muted-foreground tabular-nums mt-0.5 truncate">
                {{ s.prot }}g PRO · {{ s.kcal }} kcal · {{ s.carb }}g CARB · {{ s.fat }}g FAT · {{ s.fiber }}g FIB
              </div>
            </button>
          </div>
        </div>

        <!-- Amount -->
        <div>
          <FormLabel class="mb-2">Amount (grams)</FormLabel>
          <FormInput
            ref="amountInput"
            v-model="amountStr"
            class="w-full"
            placeholder="100"
            @input="lastAmountAutoFilled = false"
          />
          <div class="flex items-center justify-between mt-1.5">
            <span v-if="lastAmountAutoFilled" class="text-xs text-muted-foreground font-medium">
              From last entry
            </span>
            <span v-else class="text-xs text-muted-foreground">Supports math (e.g. 50 + 25)</span>
            <span v-if="amountResolved" class="text-xs font-medium text-foreground tabular-nums">
              = {{ amountResolved }}g
            </span>
          </div>
          <div v-if="goalHintsText" class="mt-1 text-xs text-muted-foreground">{{ goalHintsText }}</div>
        </div>

        <!-- Nutritional info -->
        <div>
          <FormLabel class="mb-2">Nutritional info (per 100g)</FormLabel>
          <div class="grid grid-cols-3 gap-3">
            <NutrInput v-model="kcalPer100g" label="Cals (g) / 100g" />
            <NutrInput v-model="proteinPer100g" label="Pro (g) / 100g" />
            <NutrInput v-model="fiberPer100g" label="Fib (g) / 100g" />
            <NutrInput v-model="carbsPer100g" label="Carb (g) / 100g" />
            <NutrInput v-model="fatPer100g" label="Fat (g) / 100g" />
          </div>
        </div>

        <!-- Meal: preselected from the time of day, one tap to change -->
        <div>
          <FormLabel class="mb-2">Meal</FormLabel>
          <div :class="[segmentedClass, 'grid grid-cols-4']">
            <button
              v-for="m in MEALS"
              :key="m.value"
              type="button"
              :class="segmentClass(meal === m.value)"
              :aria-pressed="meal === m.value"
              @click="meal = m.value"
            >
              {{ m.label }}
            </button>
          </div>
        </div>
      </div>

      <div class="px-5 pb-6 pt-2 space-y-3">
        <ErrorBanner v-if="scanError" :message="scanError">
          <button class="ml-2 font-medium underline underline-offset-2" @click="showScanner = true">Scan again</button>
        </ErrorBanner>

        <div v-if="barcodeLoading" class="text-center text-sm text-muted-foreground">
          Looking up product…
        </div>

        <AppButton :disabled="!proteinPer100g" @click="submit">
          {{ editingEntry ? 'Save Changes' : 'Add to Log' }}
        </AppButton>
      </div>
    </div>
  </ModalSheet>

  <BarcodeScanner v-if="showScanner" @scan="onBarcodeScan" @close="showScanner = false" />
</template>
