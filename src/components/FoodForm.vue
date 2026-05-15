<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useOpenFoodFacts } from '@/composables/useOpenFoodFacts'
import { useFoodEntries } from '@/composables/useFoodEntries'
import { calcMathExpr } from '@/utils/math'
import { FOODS } from '@/utils/fooditems'
import type { FoodEntry, NutritionData } from '@/types'
import BarcodeScanner from './BarcodeScanner.vue'
import IcnX from '~icons/lucide/x'
import IcnScan from '~icons/lucide/scan-barcode'

interface EditingEntry extends Partial<FoodEntry> {
  id: string
}

interface ContainerPrefill {
  name: string
  proteinPer100g: number
  kcalPer100g?: number
  fiberPer100g?: number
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
      isContainerMode?: boolean
      startAutoFilled?: boolean
      containerEndStr?: string
    },
  ]
  close: []
}>()

const { allEntries, hasOpenContainer, getLastClosedContainer } = useFoodEntries()

const name = ref('')
const amountStr = ref('100')
const proteinPer100g = ref('')
const kcalPer100g = ref('')
const fiberPer100g = ref('')
const showScanner = ref(false)
const suggestionsOpen = ref(false)
const containerMode = ref(false)
const startAutoFilled = ref(false)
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
      containerMode.value = false
      startAutoFilled.value = false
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
    amountStr.value = String(p.startWeight)
    containerMode.value = true
    startAutoFilled.value = true
  },
  { immediate: true },
)

// REQ-46: auto-fill start weight from last closed container when name matches
watch([name, containerMode], ([n, cm]) => {
  if (!cm || isClosingContainer.value || props.editingEntry?.containerStart != null) return
  const last = getLastClosedContainer(n.trim())
  if (last?.containerEnd != null) {
    amountStr.value = String(last.containerEnd)
    startAutoFilled.value = true
  } else if (startAutoFilled.value) {
    amountStr.value = '100'
    startAutoFilled.value = false
  }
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

  type Sug = { name: string; prot: number; kcal: number; fiber: number; date?: string }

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
      date: e.date,
    }))
    .sort((a, b) => rankOf(a.name) - rankOf(b.name) || (b.date ?? '').localeCompare(a.date ?? ''))

  const pastKeys = new Set([...pastMap.keys()])

  const db: Sug[] = Object.entries(FOODS)
    .filter(([n]) => n.toLowerCase().includes(q) && !pastKeys.has(n.toLowerCase()))
    .map(([n, v]) => ({ name: n, prot: v.prot, kcal: v.kcal, fiber: v.fiber }))
    .sort((a, b) => rankOf(a.name) - rankOf(b.name))

  return [...past, ...db].slice(0, 8)
})

function applySuggestion(s: { name: string; prot: number; kcal: number; fiber: number }) {
  name.value = s.name
  proteinPer100g.value = String(s.prot)
  kcalPer100g.value = String(s.kcal)
  fiberPer100g.value = String(s.fiber)
  suggestionsOpen.value = false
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
  })
}
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-50 flex flex-col justify-end"
      style="background: rgba(0, 0, 0, 0.5)"
      @click.self="emit('close')"
    >
      <div class="bg-white max-h-[92dvh] flex flex-col" style="padding-bottom: env(safe-area-inset-bottom)">
        <div class="flex justify-center pt-3 pb-1 shrink-0">
          <div class="w-10 h-1 bg-gray-200 rounded-full" />
        </div>

        <div class="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <h2 class="text-lg font-black">
            {{ isClosingContainer ? 'Enter End Weight' : editingEntry ? 'Edit Food' : 'Add Food' }}
          </h2>
          <button class="p-1 -mr-1 text-gray-400 active:text-black" @click="emit('close')">
            <IcnX class="w-5 h-5" />
          </button>
        </div>

        <div class="overflow-y-auto flex-1">
          <div class="px-5 py-5 space-y-6">

            <!-- Food name -->
            <div class="relative">
              <label class="form-label">Food Name</label>
              <div class="flex items-center gap-2">
                <input
                  v-model="name"
                  type="text"
                  placeholder="e.g. Avocado"
                  :readonly="isReadonlyFields"
                  class="flex-1 border-b-2 border-gray-200 pb-1.5 text-lg placeholder-gray-300 outline-none bg-transparent transition-colors"
                  :class="isReadonlyFields ? 'text-gray-400 pointer-events-none' : 'focus:border-black'"
                  @focus="!isReadonlyFields && (suggestionsOpen = true)"
                  @blur="hideSuggestions"
                />
                <button
                  v-if="!isReadonlyFields"
                  class="p-2 border border-gray-200 text-gray-500 active:bg-gray-100 transition-colors shrink-0"
                  @click="showScanner = true"
                >
                  <IcnScan class="w-4 h-4" />
                </button>
              </div>

              <div
                v-if="suggestionsOpen && suggestions.length > 0"
                class="absolute top-full left-0 right-0 bg-white border border-gray-200 z-10 shadow-lg max-h-48 overflow-y-auto"
              >
                <button
                  v-for="s in suggestions"
                  :key="s.name"
                  class="w-full text-left px-4 py-2.5 border-b border-gray-100 last:border-0 active:bg-gray-50"
                  @mousedown.prevent="applySuggestion(s)"
                >
                  <div class="text-sm font-medium truncate">{{ s.name }}</div>
                  <div class="text-[10px] text-gray-400 mt-0.5">
                    {{ s.prot }}g PRO · {{ s.kcal }} kcal · {{ s.fiber }}g FIB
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
              <label class="form-label">{{ amountLabel }}</label>
              <input
                v-model="amountStr"
                type="text"
                inputmode="decimal"
                :placeholder="isClosingContainer ? 'End weight' : '100'"
                class="w-full border-b-2 border-gray-200 focus:border-black pb-1.5 text-lg placeholder-gray-300 outline-none bg-transparent transition-colors"
                @input="startAutoFilled = false"
              />
              <div class="flex items-center justify-between mt-1.5">
                <span v-if="!isClosingContainer && startAutoFilled" class="text-[10px] text-amber-600 font-medium">
                  Auto-filled from last container
                </span>
                <span v-else-if="!isClosingContainer" class="text-[10px] text-gray-400">Supports math (e.g. 50 + 25)</span>
                <span v-if="isClosingContainer && editingEntry?.containerStart && amountStr" class="text-[10px] text-gray-500">
                  Consumed: {{ Math.max(0, editingEntry.containerStart - (calcMathExpr(amountStr) || 0)) }}g
                </span>
                <span v-else-if="amountResolved" class="text-[10px] font-bold text-black">
                  = {{ amountResolved }}g
                </span>
              </div>
            </div>

            <!-- Nutritional info -->
            <div>
              <label class="form-label mb-2">Nutritional info (per 100g)</label>
              <div class="grid grid-cols-3 gap-4">
                <div>
                  <label class="text-[10px] text-gray-400 block mb-1.5">Cals</label>
                  <input
                    v-model="kcalPer100g"
                    type="number"
                    inputmode="decimal"
                    placeholder="0"
                    :readonly="isReadonlyFields"
                    class="w-full border-b border-gray-300 pb-1 text-sm outline-none bg-transparent text-center transition-colors"
                    :class="isReadonlyFields ? 'opacity-50 pointer-events-none' : 'focus:border-black'"
                  />
                </div>
                <div>
                  <label class="text-[10px] text-gray-400 block mb-1.5">Pro (g)</label>
                  <input
                    v-model="proteinPer100g"
                    type="number"
                    inputmode="decimal"
                    placeholder="0"
                    :readonly="isReadonlyFields"
                    class="w-full border-b border-gray-300 pb-1 text-sm outline-none bg-transparent text-center transition-colors"
                    :class="isReadonlyFields ? 'opacity-50 pointer-events-none' : 'focus:border-black'"
                  />
                </div>
                <div>
                  <label class="text-[10px] text-gray-400 block mb-1.5">Fib (g)</label>
                  <input
                    v-model="fiberPer100g"
                    type="number"
                    inputmode="decimal"
                    placeholder="0"
                    :readonly="isReadonlyFields"
                    class="w-full border-b border-gray-300 pb-1 text-sm outline-none bg-transparent text-center transition-colors"
                    :class="isReadonlyFields ? 'opacity-50 pointer-events-none' : 'focus:border-black'"
                  />
                </div>
              </div>
            </div>

            <!-- Container mode toggle (only for new entries, not when editing or continuing a container) -->
            <div v-if="!editingEntry && !newContainerFrom" class="flex items-center justify-between">
              <div>
                <div class="text-sm font-semibold">Container mode</div>
                <div class="text-[10px] text-gray-400">Track start/end weight of a container</div>
              </div>
              <button
                class="w-12 h-6 rounded-full transition-colors relative"
                :class="containerMode ? 'bg-black' : 'bg-gray-200'"
                @click="containerMode = !containerMode; startAutoFilled = false"
              >
                <div
                  class="absolute top-1 w-4 h-4 bg-white rounded-full transition-all"
                  :class="containerMode ? 'left-7' : 'left-1'"
                />
              </button>
            </div>
          </div>

          <div class="px-5 pb-6 pt-2 space-y-3">
            <!-- Errors -->
            <div v-if="scanError" class="text-sm text-red-500 bg-red-50 px-3 py-2">
              {{ scanError }}
              <button class="ml-2 underline text-red-600" @click="showScanner = true">Scan again</button>
            </div>
            <div v-if="containerError" class="text-sm text-red-500 bg-red-50 px-3 py-2">
              {{ containerError }}
            </div>

            <div v-if="barcodeLoading" class="text-center text-sm text-gray-400">
              Looking up product…
            </div>

            <button
              class="w-full bg-black text-white font-bold uppercase tracking-widest py-4 text-sm active:opacity-80 disabled:opacity-30 transition-opacity"
              :disabled="!proteinPer100g || (isClosingContainer && !amountStr)"
              @click="submit"
            >
              {{ isClosingContainer ? 'Enter' : editingEntry ? 'Save Changes' : 'Add to Log' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <BarcodeScanner v-if="showScanner" @scan="onBarcodeScan" @close="showScanner = false" />
  </Teleport>
</template>

<style scoped>
.form-label {
  display: block;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #9ca3af;
  margin-bottom: 4px;
}
</style>
