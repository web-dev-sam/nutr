<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useOpenFoodFacts } from '@/composables/useOpenFoodFacts'
import { useFoodEntries } from '@/composables/useFoodEntries'
import { useProfile } from '@/composables/useProfile'
import { calcMathExpr } from '@/utils/math'
import { FOODS } from '@/utils/fooditems'
import type { FoodEntry, NutritionData } from '@/types'
import BarcodeScanner from './BarcodeScanner.vue'
import ModalSheet from './ui/ModalSheet.vue'
import AppButton from './ui/AppButton.vue'
import FormLabel from './ui/FormLabel.vue'
import FormInput from './ui/FormInput.vue'
import NutrInput from './ui/NutrInput.vue'
import Toggle from './ui/Toggle.vue'
import ErrorBanner from './ui/ErrorBanner.vue'
import IconButton from './ui/IconButton.vue'
import IcnScan from '~icons/lucide/scan-barcode'

interface EditingEntry extends Partial<FoodEntry> {
  id: string
}

interface ContainerPrefill {
  name: string
  proteinPer100g: number
  kcalPer100g?: number
  fiberPer100g?: number
  carbsPer100g?: number
  fatPer100g?: number
  startWeight: number
}

const props = defineProps<{
  editingEntry?: EditingEntry | null
  newContainerFrom?: ContainerPrefill | null
}>()
const emit = defineEmits<{
  save: [
    data: {
      id?: string
      name: string
      amountStr: string
      proteinPer100g: number
      kcalPer100g?: number
      fiberPer100g?: number
      carbsPer100g?: number
      fatPer100g?: number
      isContainerMode?: boolean
      startAutoFilled?: boolean
      containerEndStr?: string
    },
  ]
  close: []
}>()

const { allEntries, hasOpenContainer, getLastClosedContainer, totalProtein, totalKcal, totalFiber, totalCarbs, totalFat } = useFoodEntries()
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
const containerMode = ref(false)
const startAutoFilled = ref(false)
const lastAmountAutoFilled = ref(false)
const scanError = ref<string | null>(null)
const containerError = ref<string | null>(null)

// True when editing an open container — the amount field becomes the end weight
const isClosingContainer = computed(
  () => !!props.editingEntry?.containerStart && props.editingEntry?.containerEnd == null,
)

// Lock name + nutrition when closing a container OR continuing from a previous one
const isReadonlyFields = computed(() => isClosingContainer.value || !!props.newContainerFrom)

watch(
  () => props.editingEntry,
  (e) => {
    scanError.value = null
    containerError.value = null
    if (e) {
      name.value = e.name ?? ''
      proteinPer100g.value = e.proteinPer100g != null ? String(e.proteinPer100g) : ''
      kcalPer100g.value = e.kcalPer100g != null ? String(e.kcalPer100g) : ''
      fiberPer100g.value = e.fiberPer100g != null ? String(e.fiberPer100g) : ''
      carbsPer100g.value = e.carbsPer100g != null ? String(e.carbsPer100g) : ''
      fatPer100g.value = e.fatPer100g != null ? String(e.fatPer100g) : ''
      containerMode.value = e.containerStart != null
      startAutoFilled.value = false
      // For closing: clear amount so user types end weight; for normal edit: pre-fill amount
      amountStr.value =
        e.containerStart != null && e.containerEnd == null
          ? ''
          : e.amountEaten != null
            ? String(e.amountEaten)
            : '100'
    } else {
      name.value = ''
      amountStr.value = '100'
      proteinPer100g.value = ''
      kcalPer100g.value = ''
      fiberPer100g.value = ''
      carbsPer100g.value = ''
      fatPer100g.value = ''
      containerMode.value = false
      startAutoFilled.value = false
      lastAmountAutoFilled.value = false
    }
  },
  { immediate: true },
)

watch(
  () => props.newContainerFrom,
  (p) => {
    if (!p) return
    scanError.value = null
    containerError.value = null
    name.value = p.name
    proteinPer100g.value = String(p.proteinPer100g)
    kcalPer100g.value = p.kcalPer100g != null ? String(p.kcalPer100g) : ''
    fiberPer100g.value = p.fiberPer100g != null ? String(p.fiberPer100g) : ''
    carbsPer100g.value = p.carbsPer100g != null ? String(p.carbsPer100g) : ''
    fatPer100g.value = p.fatPer100g != null ? String(p.fatPer100g) : ''
    amountStr.value = String(p.startWeight)
    containerMode.value = true
    startAutoFilled.value = true
  },
  { immediate: true },
)

// REQ-46: auto-fill start weight from last closed container when name matches
watch([name, containerMode], ([n, cm]) => {
  if (cm) {
    if (isClosingContainer.value || props.editingEntry?.containerStart != null) return
    const last = getLastClosedContainer(n.trim())
    if (last?.containerEnd != null) {
      amountStr.value = String(last.containerEnd)
      startAutoFilled.value = true
    } else if (startAutoFilled.value) {
      amountStr.value = '100'
      startAutoFilled.value = false
    }
    return
  }
  // Regular mode: pre-fill amount from last non-container entry with same name
  if (props.editingEntry) return
  const nl = n.trim().toLowerCase()
  const last = allEntries.value
    .filter((e) => e.name.toLowerCase() === nl && e.containerStart == null)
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
  if (containerMode.value && !isClosingContainer.value) return []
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

const amountLabel = computed(() => {
  if (isClosingContainer.value) return 'End Weight (g)'
  if (containerMode.value) return 'Start Weight (g)'
  return 'Amount (grams)'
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
  containerError.value = null
  const protein = parseFloat(proteinPer100g.value)
  if (isNaN(protein)) return

  // Closing an open container
  if (isClosingContainer.value) {
    const endW = calcMathExpr(amountStr.value)
    if (isNaN(endW) || endW < 0) {
      containerError.value = 'End weight must be 0 or greater.'
      return
    }
    if (endW >= props.editingEntry!.containerStart!) {
      containerError.value = 'End weight must be less than start weight.'
      return
    }
    emit('save', {
      id: props.editingEntry?.id,
      name: name.value,
      amountStr: amountStr.value,
      proteinPer100g: protein,
      kcalPer100g: parseFloat(kcalPer100g.value) || undefined,
      fiberPer100g: parseFloat(fiberPer100g.value) || undefined,
      carbsPer100g: parseFloat(carbsPer100g.value) || undefined,
      fatPer100g: parseFloat(fatPer100g.value) || undefined,
      containerEndStr: amountStr.value,
    })
    return
  }

  // New container entry
  if (containerMode.value) {
    // REQ-48: block if open container for this food already exists
    if (hasOpenContainer(name.value)) {
      containerError.value = 'An open container for this food already exists. Close it first.'
      return
    }
    emit('save', {
      id: props.editingEntry?.id,
      name: name.value,
      amountStr: amountStr.value,
      proteinPer100g: protein,
      kcalPer100g: parseFloat(kcalPer100g.value) || undefined,
      fiberPer100g: parseFloat(fiberPer100g.value) || undefined,
      carbsPer100g: parseFloat(carbsPer100g.value) || undefined,
      fatPer100g: parseFloat(fatPer100g.value) || undefined,
      isContainerMode: true,
      startAutoFilled: startAutoFilled.value,
    })
    return
  }

  // Regular entry
  emit('save', {
    id: props.editingEntry?.id,
    name: name.value,
    amountStr: amountStr.value,
    proteinPer100g: protein,
    kcalPer100g: parseFloat(kcalPer100g.value) || undefined,
    fiberPer100g: parseFloat(fiberPer100g.value) || undefined,
    carbsPer100g: parseFloat(carbsPer100g.value) || undefined,
    fatPer100g: parseFloat(fatPer100g.value) || undefined,
  })
}
</script>

<template>
  <ModalSheet
    :title="isClosingContainer ? 'Enter End Weight' : editingEntry ? 'Edit Food' : 'Add Food'"
    full-height
    @close="emit('close')"
  >
    <div class="overflow-y-auto flex-1">
      <div class="px-5 py-5 space-y-6">

        <!-- Food name -->
        <div class="relative">
          <FormLabel class="mb-1">Food Name</FormLabel>
          <div class="flex items-center gap-2">
            <FormInput
              v-model="name"
              class="flex-1"
              placeholder="e.g. Avocado"
              :readonly="isReadonlyFields"
              :autofocus="!isReadonlyFields"
              @focus="!isReadonlyFields && (suggestionsOpen = true)"
              @blur="hideSuggestions"
            />
            <IconButton v-if="!isReadonlyFields" variant="outlined" @click="showScanner = true">
              <IcnScan class="w-4 h-4" />
            </IconButton>
          </div>

          <div
            v-if="suggestionsOpen && suggestions.length > 0"
            class="absolute top-full left-0 right-0 bg-white border border-gray-200 z-10 shadow-lg max-h-48 overflow-y-auto"
          >
            <button
              v-for="s in suggestions"
              :key="s.name"
              class="w-full text-left px-4 py-2.5 border-b border-gray-100 last:border-0 active:bg-gray-100"
              @mousedown.prevent="applySuggestion(s)"
            >
              <div class="text-sm font-medium truncate">{{ s.name }}</div>
              <div class="text-[10px] text-gray-400 mt-0.5">
                {{ s.prot }}g PRO · {{ s.kcal }} kcal · {{ s.carb }}g CARB · {{ s.fat }}g FAT · {{ s.fiber }}g FIB
              </div>
            </button>
          </div>
        </div>

        <!-- Open container info (read-only start weight display) -->
        <div v-if="isClosingContainer" class="bg-amber-50 border border-amber-200 px-4 py-3">
          <div class="text-[10px] font-semibold uppercase tracking-widest text-amber-600 mb-1">Start Weight</div>
          <div class="text-2xl font-black">{{ editingEntry?.containerStart }}g</div>
        </div>

        <!-- Amount / start weight / end weight -->
        <div>
          <FormLabel class="mb-1">{{ amountLabel }}</FormLabel>
          <FormInput
            ref="amountInput"
            v-model="amountStr"
            class="w-full"
            :placeholder="isClosingContainer ? 'End weight' : '100'"
            :autofocus="isReadonlyFields"
            @input="startAutoFilled = false; lastAmountAutoFilled = false"
          />
          <div class="flex items-center justify-between mt-1.5">
            <span v-if="!isClosingContainer && startAutoFilled" class="text-[10px] text-amber-600 font-medium">
              Auto-filled from last container
            </span>
            <span v-else-if="!isClosingContainer && lastAmountAutoFilled" class="text-[10px] text-gray-400 font-medium">
              From last entry
            </span>
            <span v-else-if="!isClosingContainer" class="text-[10px] text-gray-400">Supports math (e.g. 50 + 25)</span>
            <span v-if="isClosingContainer && editingEntry?.containerStart && amountStr" class="text-[10px] text-gray-500">
              Consumed: {{ Math.max(0, editingEntry.containerStart - (calcMathExpr(amountStr) || 0)) }}g
            </span>
            <span v-else-if="amountResolved" class="text-[10px] font-bold text-black">
              = {{ amountResolved }}g
            </span>
          </div>
          <div v-if="goalHintsText" class="mt-1 text-[10px] text-gray-400">{{ goalHintsText }}</div>
        </div>

        <!-- Nutritional info -->
        <div>
          <FormLabel class="mb-2">Nutritional info (per 100g)</FormLabel>
          <div class="grid grid-cols-3 gap-4">
            <NutrInput v-model="kcalPer100g" label="Cals (g) / 100g" :readonly="isReadonlyFields" />
            <NutrInput v-model="proteinPer100g" label="Pro (g) / 100g" :readonly="isReadonlyFields" />
            <NutrInput v-model="fiberPer100g" label="Fib (g) / 100g" :readonly="isReadonlyFields" />
            <NutrInput v-model="carbsPer100g" label="Carb (g) / 100g" :readonly="isReadonlyFields" />
            <NutrInput v-model="fatPer100g" label="Fat (g) / 100g" :readonly="isReadonlyFields" />
          </div>
        </div>

        <!-- Container mode toggle (only for new entries, not when editing or continuing a container) -->
        <div v-if="!editingEntry && !newContainerFrom" class="flex items-center justify-between">
          <div>
            <div class="text-sm font-semibold">Container mode</div>
            <div class="text-[10px] text-gray-400">Track start/end weight of a container</div>
          </div>
          <Toggle
            :model-value="containerMode"
            @update:model-value="containerMode = $event; startAutoFilled = false"
          />
        </div>
      </div>

      <div class="px-5 pb-6 pt-2 space-y-3">
        <ErrorBanner v-if="scanError" :message="scanError">
          <button class="ml-2 underline text-red-600" @click="showScanner = true">Scan again</button>
        </ErrorBanner>
        <ErrorBanner v-if="containerError" :message="containerError" />

        <div v-if="barcodeLoading" class="text-center text-sm text-gray-400">
          Looking up product…
        </div>

        <AppButton
          :disabled="!proteinPer100g || (isClosingContainer && !amountStr)"
          @click="submit"
        >
          {{ isClosingContainer ? 'Enter' : editingEntry ? 'Save Changes' : 'Add to Log' }}
        </AppButton>
      </div>
    </div>
  </ModalSheet>

  <BarcodeScanner v-if="showScanner" @scan="onBarcodeScan" @close="showScanner = false" />
</template>
