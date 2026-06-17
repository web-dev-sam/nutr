<script setup lang="ts">
import { ref, computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { useFoodEntries } from '@/composables/useFoodEntries'
import { useExerciseEntries } from '@/composables/useExerciseEntries'
import { useProfile } from '@/composables/useProfile'
import IcnChevLeft from '~icons/lucide/chevron-left'
import IcnChevRight from '~icons/lucide/chevron-right'

type Stat = 'kcal' | 'protein' | 'fiber' | 'water'
type Period = 'week' | 'month'

const { getDayTotals, getDayWater } = useFoodEntries()
const { getDayKcalBurned } = useExerciseEntries()
const { tdee, calorieGoal, proteinGoal, fiberGoal, waterGoal } = useProfile()

const nullNumSerializer = {
  read: (v: string) => { const n = parseFloat(v); return isNaN(n) ? null : n },
  write: (v: number | null) => (v == null ? '' : String(v)),
}
const minKcal = useLocalStorage<number | null>('nutr-min-kcal', null, { serializer: nullNumSerializer })
const minProtein = useLocalStorage<number | null>('nutr-min-protein', null, { serializer: nullNumSerializer })
const minFiber = useLocalStorage<number | null>('nutr-min-fiber', null, { serializer: nullNumSerializer })
const minWater = useLocalStorage<number | null>('nutr-min-water', null, { serializer: nullNumSerializer })
const maxKcal = useLocalStorage<number | null>('nutr-max-kcal', null, { serializer: nullNumSerializer })
const maxProtein = useLocalStorage<number | null>('nutr-max-protein', null, { serializer: nullNumSerializer })
const maxFiber = useLocalStorage<number | null>('nutr-max-fiber', null, { serializer: nullNumSerializer })
const maxWater = useLocalStorage<number | null>('nutr-max-water', null, { serializer: nullNumSerializer })

const period = ref<Period>('month')
const stat = ref<Stat>('kcal')
const selectedDate = ref<string | null>(null)

function fmt(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const today = fmt(new Date())

function monthStart(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

function weekStart(d: Date): string {
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  const mon = new Date(d)
  mon.setDate(d.getDate() + diff)
  return fmt(mon)
}

const periodStart = ref(monthStart(new Date()))

function setPeriod(p: Period) {
  if (period.value === p) return
  period.value = p
  selectedDate.value = null
  periodStart.value = p === 'month' ? monthStart(new Date()) : weekStart(new Date())
}

function prev() {
  selectedDate.value = null
  const d = new Date(periodStart.value + 'T00:00:00')
  if (period.value === 'month') { d.setMonth(d.getMonth() - 1); periodStart.value = monthStart(d) }
  else { d.setDate(d.getDate() - 7); periodStart.value = fmt(d) }
}

function next() {
  selectedDate.value = null
  const d = new Date(periodStart.value + 'T00:00:00')
  if (period.value === 'month') { d.setMonth(d.getMonth() + 1); periodStart.value = monthStart(d) }
  else { d.setDate(d.getDate() + 7); periodStart.value = fmt(d) }
}

const periodLabel = computed(() => {
  const d = new Date(periodStart.value + 'T00:00:00')
  if (period.value === 'month') return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const end = new Date(d)
  end.setDate(d.getDate() + 6)
  return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
})

const days = computed<string[]>(() => {
  const start = new Date(periodStart.value + 'T00:00:00')
  const result: string[] = []
  if (period.value === 'month') {
    const y = start.getFullYear(), m = start.getMonth()
    const count = new Date(y, m + 1, 0).getDate()
    for (let i = 0; i < count; i++) result.push(fmt(new Date(y, m, i + 1)))
  } else {
    for (let i = 0; i < 7; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i); result.push(fmt(d))
    }
  }
  return result
})

const goalValue = computed(() => {
  if (stat.value === 'kcal') return calorieGoal.value ?? tdee.value
  if (stat.value === 'protein') return proteinGoal.value
  if (stat.value === 'water') return waterGoal.value
  return fiberGoal.value
})

const minValue = computed(() => {
  if (stat.value === 'kcal') return minKcal.value
  if (stat.value === 'protein') return minProtein.value
  if (stat.value === 'water') return minWater.value
  return minFiber.value
})

const maxValue = computed(() => {
  if (stat.value === 'kcal') return maxKcal.value
  if (stat.value === 'protein') return maxProtein.value
  if (stat.value === 'water') return maxWater.value
  return maxFiber.value
})

const currentMinStr = computed({
  get: () => (minValue.value != null ? String(minValue.value) : ''),
  set: (s: string) => {
    const n = parseFloat(s)
    const v = isNaN(n) || n <= 0 ? null : Math.round(n)
    if (stat.value === 'kcal') minKcal.value = v
    else if (stat.value === 'protein') minProtein.value = v
    else if (stat.value === 'water') minWater.value = v
    else minFiber.value = v
  },
})

const currentMaxStr = computed({
  get: () => (maxValue.value != null ? String(maxValue.value) : ''),
  set: (s: string) => {
    const n = parseFloat(s)
    const v = isNaN(n) || n <= 0 ? null : Math.round(n)
    if (stat.value === 'kcal') maxKcal.value = v
    else if (stat.value === 'protein') maxProtein.value = v
    else if (stat.value === 'water') maxWater.value = v
    else maxFiber.value = v
  },
})

const statUnit = computed(() => (stat.value === 'kcal' ? 'kcal' : stat.value === 'water' ? 'ml' : 'g'))

const chartData = computed(() =>
  days.value.map((date) => {
    const t = getDayTotals(date)
    const raw = stat.value === 'kcal'
      ? t.kcal
      : stat.value === 'protein'
        ? t.protein
        : stat.value === 'water'
          ? getDayWater(date)
          : t.fiber
    const value = stat.value === 'kcal' ? Math.max(0, raw - getDayKcalBurned(date)) : raw
    return { date, value }
  }),
)

// SVG layout constants
const W = 380
const H = 200
const PL = 36   // left: Y-axis labels
const PR = 50   // right: line labels
const PT = 12
const PB = 20
const innerW = W - PL - PR
const innerH = H - PT - PB

const rawMax = computed(() =>
  Math.max(...chartData.value.map((d) => d.value), goalValue.value, minValue.value ?? 0, maxValue.value ?? 0, 1),
)

function niceStep(max: number): number {
  if (max <= 0) return 1
  const rough = max / 4
  const mag = Math.pow(10, Math.floor(Math.log10(rough)))
  const norm = rough / mag
  return (norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10) * mag
}

const tickStep = computed(() => niceStep(rawMax.value))
const chartMax = computed(() => Math.ceil(rawMax.value / tickStep.value) * tickStep.value)

const yTicks = computed(() => {
  const ticks: number[] = []
  for (let v = 0; v <= chartMax.value + tickStep.value * 0.01; v += tickStep.value) {
    ticks.push(Math.round(v))
  }
  return ticks
})

const slotW = computed(() => innerW / days.value.length)
const barW = computed(() => Math.max(slotW.value, 1))

function barX(i: number) { return PL + i * slotW.value }
function valToY(v: number) { return PT + innerH - (v / chartMax.value) * innerH }
function barHeight(v: number) { return (v / chartMax.value) * innerH }

const goalY = computed(() => valToY(goalValue.value))
const minY = computed(() => (minValue.value != null ? valToY(minValue.value) : null))
const maxY = computed(() => (maxValue.value != null ? valToY(maxValue.value) : null))

const xLabels = computed(() =>
  days.value.flatMap((date, i) => {
    if (period.value === 'week') return [{ i, label: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'][i] ?? '' }]
    const day = new Date(date + 'T00:00:00').getDate()
    return day === 1 || day % 5 === 0 ? [{ i, label: String(day) }] : []
  }),
)

const effectiveSelected = computed(() =>
  selectedDate.value ?? (days.value.includes(today) ? today : null),
)

const selectedBar = computed(() => {
  const date = effectiveSelected.value
  if (!date) return null
  const idx = days.value.indexOf(date)
  return idx !== -1 ? chartData.value[idx] : null
})

const selectedBarLabel = computed(() => {
  const date = effectiveSelected.value
  if (!date) return null
  return new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
  })
})

function selectBar(date: string) {
  selectedDate.value = selectedDate.value === date ? null : date
}

const stats: { key: Stat; label: string }[] = [
  { key: 'kcal', label: 'Calories' },
  { key: 'protein', label: 'Protein' },
  { key: 'fiber', label: 'Fiber' },
  { key: 'water', label: 'Water' },
]
</script>

<template>
  <div class="flex flex-col min-h-full pb-8">
    <!-- Period navigation -->
    <div class="flex items-center px-4 py-4 gap-2">
      <button class="p-1.5 text-gray-400 hover:text-gray-700 transition-colors" @click="prev">
        <IcnChevLeft class="w-4 h-4" />
      </button>
      <span class="flex-1 text-center text-sm font-semibold">{{ periodLabel }}</span>
      <button class="p-1.5 text-gray-400 hover:text-gray-700 transition-colors" @click="next">
        <IcnChevRight class="w-4 h-4" />
      </button>
    </div>

    <!-- Bar chart -->
    <div class="px-2">
      <svg :viewBox="`0 0 ${W} ${H}`" class="w-full" aria-hidden="true">
        <!-- Y-axis gridlines + labels -->
        <g v-for="tick in yTicks" :key="tick">
          <line
            :x1="PL" :y1="valToY(tick)"
            :x2="PL + innerW" :y2="valToY(tick)"
            stroke="#e5e7eb" stroke-width="0.5"
          />
          <text
            :x="PL - 4" :y="valToY(tick) + 3.5"
            text-anchor="end" font-size="8.5" fill="#9ca3af"
          >{{ tick.toLocaleString() }}</text>
        </g>

        <!-- Min line — grey, 1px -->
        <g v-if="minY !== null">
          <line
            :x1="PL" :y1="minY"
            :x2="PL + innerW" :y2="minY"
            stroke="#9ca3af" stroke-width="1" stroke-dasharray="4 3"
          />
          <text
            :x="PL + innerW + 4" :y="minY + 3.5"
            text-anchor="start" font-size="8.5" fill="#9ca3af"
          >min</text>
        </g>

        <!-- Goal line — black, 1px -->
        <line
          :x1="PL" :y1="goalY"
          :x2="PL + innerW" :y2="goalY"
          stroke="#111827" stroke-width="1" stroke-dasharray="4 3"
        />
        <text
          :x="PL + innerW + 4" :y="goalY + 3.5"
          text-anchor="start" font-size="8.5" fill="#111827"
        >goal</text>

        <!-- Max line — grey, 1px -->
        <g v-if="maxY !== null">
          <line
            :x1="PL" :y1="maxY"
            :x2="PL + innerW" :y2="maxY"
            stroke="#9ca3af" stroke-width="1" stroke-dasharray="4 3"
          />
          <text
            :x="PL + innerW + 4" :y="maxY + 3.5"
            text-anchor="start" font-size="8.5" fill="#9ca3af"
          >max</text>
        </g>

        <!-- Bars -->
        <rect
          v-for="(d, i) in chartData"
          :key="d.date"
          :x="barX(i)" :y="valToY(d.value)"
          :width="barW" :height="barHeight(d.value)"
          :fill="d.date === effectiveSelected ? '#111827' : '#d1d5db'"
        />

        <!-- Full-height tap targets (mobile) -->
        <rect
          v-for="(d, i) in chartData"
          :key="'t' + d.date"
          :x="barX(i)" :y="PT"
          :width="barW" :height="innerH"
          fill="transparent"
          class="cursor-pointer"
          @click="selectBar(d.date)"
        />

        <!-- X-axis labels -->
        <text
          v-for="l in xLabels" :key="l.i"
          :x="barX(l.i) + barW / 2" :y="H - 3"
          text-anchor="middle" font-size="8" fill="#9ca3af"
        >{{ l.label }}</text>
      </svg>
    </div>

    <!-- Selected bar info -->
    <div class="px-5 h-7 flex items-center justify-between">
      <span v-if="selectedBarLabel" class="text-xs text-gray-400">{{ selectedBarLabel }}</span>
      <span v-if="selectedBar" class="text-sm font-bold ml-auto">
        {{ Math.round(selectedBar.value).toLocaleString() }}
        <span class="text-xs font-normal text-gray-400">{{ statUnit }}</span>
      </span>
    </div>

    <!-- Controls -->
    <div class="px-5 pt-2 space-y-3">
      <!-- Stat selector -->
      <div class="flex gap-2">
        <button
          v-for="s in stats" :key="s.key"
          class="flex-1 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors"
          :class="stat === s.key ? 'bg-black text-white' : 'bg-gray-100 text-gray-400'"
          @click="stat = s.key"
        >{{ s.label }}</button>
      </div>

      <!-- Period selector -->
      <div class="flex gap-2">
        <button
          v-for="p in [{ key: 'week' as Period, label: 'Week' }, { key: 'month' as Period, label: 'Month' }]"
          :key="p.key"
          class="flex-1 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors"
          :class="period === p.key ? 'bg-black text-white' : 'bg-gray-100 text-gray-400'"
          @click="setPeriod(p.key)"
        >{{ p.label }}</button>
      </div>

      <!-- Min / Max thresholds -->
      <div class="flex gap-4 pt-1">
        <div class="flex items-center gap-2">
          <span class="text-xs font-semibold uppercase tracking-wider text-gray-400 w-8">Min</span>
          <input
            type="number" min="0" placeholder="—"
            v-model="currentMinStr"
            class="w-20 text-sm font-bold text-right bg-transparent border-b border-gray-200 focus:border-black focus:outline-none"
          />
          <span class="text-xs text-gray-400">{{ statUnit }}</span>
          <button
            v-if="minValue != null"
            class="ml-1 text-xs text-gray-300 hover:text-gray-500 transition-colors"
            @click="currentMinStr = ''"
          >✕</button>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-xs font-semibold uppercase tracking-wider text-gray-800 w-8">Max</span>
          <input
            type="number" min="0" placeholder="—"
            v-model="currentMaxStr"
            class="w-20 text-sm font-bold text-right bg-transparent border-b border-gray-200 focus:border-black focus:outline-none"
          />
          <span class="text-xs text-gray-400">{{ statUnit }}</span>
          <button
            v-if="maxValue != null"
            class="ml-1 text-xs text-gray-300 hover:text-gray-500 transition-colors"
            @click="currentMaxStr = ''"
          >✕</button>
        </div>
      </div>
    </div>
  </div>
</template>
