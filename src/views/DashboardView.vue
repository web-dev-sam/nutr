<script setup lang="ts">
import { ref, computed, type Ref } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { useFoodEntries } from '@/composables/useFoodEntries'
import { useProfile } from '@/composables/useProfile'
import IcnChevLeft from '~icons/lucide/chevron-left'
import IcnChevRight from '~icons/lucide/chevron-right'
import IcnX from '~icons/lucide/x'
import IconButton from '@/components/ui/IconButton.vue'
import { inputClass, segmentClass, segmentedClass } from '@/components/ui/classes'

type Stat = 'kcal' | 'protein' | 'fiber' | 'carbs' | 'fat' | 'water'
type Period = 'week' | 'month'

const { getDayTotals, getDayWater } = useFoodEntries()
const { tdee, calorieGoal, proteinGoal, fiberGoal, carbsGoal, fatGoal, waterGoal } = useProfile()

const nullNumSerializer = {
  read: (v: string) => { const n = parseFloat(v); return isNaN(n) ? null : n },
  write: (v: number | null) => (v == null ? '' : String(v)),
}
const statKeys: Stat[] = ['kcal', 'protein', 'fiber', 'carbs', 'fat', 'water']
const minRefs = Object.fromEntries(
  statKeys.map((k) => [k, useLocalStorage<number | null>(`nutr-min-${k}`, null, { serializer: nullNumSerializer })]),
) as Record<Stat, Ref<number | null>>
const maxRefs = Object.fromEntries(
  statKeys.map((k) => [k, useLocalStorage<number | null>(`nutr-max-${k}`, null, { serializer: nullNumSerializer })]),
) as Record<Stat, Ref<number | null>>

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
  switch (stat.value) {
    case 'kcal': return calorieGoal.value ?? tdee.value
    case 'protein': return proteinGoal.value
    case 'carbs': return carbsGoal.value
    case 'fat': return fatGoal.value
    case 'water': return waterGoal.value
    default: return fiberGoal.value
  }
})

const minValue = computed(() => minRefs[stat.value].value)
const maxValue = computed(() => maxRefs[stat.value].value)

const currentMinStr = computed({
  get: () => (minValue.value != null ? String(minValue.value) : ''),
  set: (s: string) => {
    const n = parseFloat(s)
    const v = isNaN(n) || n <= 0 ? null : Math.round(n)
    minRefs[stat.value].value = v
  },
})

const currentMaxStr = computed({
  get: () => (maxValue.value != null ? String(maxValue.value) : ''),
  set: (s: string) => {
    const n = parseFloat(s)
    const v = isNaN(n) || n <= 0 ? null : Math.round(n)
    maxRefs[stat.value].value = v
  },
})

const statUnit = computed(() => (stat.value === 'kcal' ? 'kcal' : stat.value === 'water' ? 'ml' : 'g'))

const chartData = computed(() =>
  days.value.map((date) => {
    const t = getDayTotals(date)
    const value = stat.value === 'water' ? getDayWater(date) : t[stat.value]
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
// Drawn bars leave a gap within their slot; the tap target still covers the whole slot.
const barGap = computed(() => slotW.value * 0.25)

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
  { key: 'carbs', label: 'Carbs' },
  { key: 'fat', label: 'Fat' },
  { key: 'water', label: 'Water' },
]
</script>

<template>
  <div class="flex flex-col min-h-full pt-12 pb-8">
    <!-- Period navigation -->
    <div class="flex items-center px-4 pb-3 gap-2">
      <IconButton aria-label="Previous period" @click="prev">
        <IcnChevLeft class="size-4" />
      </IconButton>
      <span class="flex-1 text-center text-sm font-medium">{{ periodLabel }}</span>
      <IconButton aria-label="Next period" @click="next">
        <IcnChevRight class="size-4" />
      </IconButton>
    </div>

    <!-- Bar chart -->
    <div class="mx-4 rounded-xl border border-border bg-card px-1 pt-2 shadow-xs">
      <svg :viewBox="`0 0 ${W} ${H}`" class="w-full" aria-hidden="true">
        <!-- Y-axis gridlines + labels -->
        <g v-for="tick in yTicks" :key="tick">
          <line
            :x1="PL" :y1="valToY(tick)"
            :x2="PL + innerW" :y2="valToY(tick)"
            class="stroke-foreground/10" stroke-width="0.5"
          />
          <text
            :x="PL - 4" :y="valToY(tick) + 3.5"
            text-anchor="end" font-size="8.5" class="fill-muted-foreground tabular-nums"
          >{{ tick.toLocaleString() }}</text>
        </g>

        <!-- Min line — muted, 1px -->
        <g v-if="minY !== null">
          <line
            :x1="PL" :y1="minY"
            :x2="PL + innerW" :y2="minY"
            class="stroke-muted-foreground" stroke-width="1" stroke-dasharray="4 3"
          />
          <text
            :x="PL + innerW + 4" :y="minY + 3.5"
            text-anchor="start" font-size="8.5" class="fill-muted-foreground"
          >min</text>
        </g>

        <!-- Goal line — foreground, 1px -->
        <line
          :x1="PL" :y1="goalY"
          :x2="PL + innerW" :y2="goalY"
          class="stroke-foreground" stroke-width="1" stroke-dasharray="4 3"
        />
        <text
          :x="PL + innerW + 4" :y="goalY + 3.5"
          text-anchor="start" font-size="8.5" font-weight="500" class="fill-foreground"
        >goal</text>

        <!-- Max line — muted, 1px -->
        <g v-if="maxY !== null">
          <line
            :x1="PL" :y1="maxY"
            :x2="PL + innerW" :y2="maxY"
            class="stroke-muted-foreground" stroke-width="1" stroke-dasharray="4 3"
          />
          <text
            :x="PL + innerW + 4" :y="maxY + 3.5"
            text-anchor="start" font-size="8.5" class="fill-muted-foreground"
          >max</text>
        </g>

        <!-- Bars -->
        <rect
          v-for="(d, i) in chartData"
          :key="d.date"
          :x="barX(i) + barGap / 2" :y="valToY(d.value)"
          :width="Math.max(barW - barGap, 1)" :height="barHeight(d.value)"
          rx="1.5"
          class="transition-colors duration-100"
          :class="d.date === effectiveSelected ? 'fill-primary' : 'fill-foreground/15'"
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
          text-anchor="middle" font-size="8" class="fill-muted-foreground"
        >{{ l.label }}</text>
      </svg>

      <!-- Selected bar info -->
      <div class="flex h-9 items-center justify-between border-t border-border px-3">
        <span v-if="selectedBarLabel" class="text-xs text-muted-foreground">{{ selectedBarLabel }}</span>
        <span v-if="selectedBar" class="text-sm font-semibold tabular-nums ml-auto">
          {{ Math.round(selectedBar.value).toLocaleString() }}
          <span class="text-xs font-normal text-muted-foreground">{{ statUnit }}</span>
        </span>
      </div>
    </div>

    <!-- Controls -->
    <div class="px-4 pt-4 space-y-3">
      <!-- Stat selector -->
      <div :class="[segmentedClass, 'grid grid-cols-3 gap-0.5']">
        <button
          v-for="s in stats" :key="s.key"
          :class="segmentClass(stat === s.key)"
          :aria-pressed="stat === s.key"
          @click="stat = s.key"
        >{{ s.label }}</button>
      </div>

      <!-- Period selector -->
      <div :class="[segmentedClass, 'grid grid-cols-2']">
        <button
          v-for="p in [{ key: 'week' as Period, label: 'Week' }, { key: 'month' as Period, label: 'Month' }]"
          :key="p.key"
          :class="segmentClass(period === p.key)"
          :aria-pressed="period === p.key"
          @click="setPeriod(p.key)"
        >{{ p.label }}</button>
      </div>

      <!-- Min / Max thresholds -->
      <div class="flex flex-wrap gap-x-5 gap-y-2 pt-1">
        <div class="flex items-center gap-2">
          <span class="w-8 text-xs font-medium text-muted-foreground">Min</span>
          <input
            type="number" min="0" placeholder="—"
            v-model="currentMinStr"
            :class="[inputClass, 'w-20 text-right font-medium']"
          />
          <span class="text-xs text-muted-foreground">{{ statUnit }}</span>
          <IconButton
            v-if="minValue != null"
            size="sm"
            aria-label="Clear min"
            @click="currentMinStr = ''"
          >
            <IcnX class="size-3.5" />
          </IconButton>
        </div>
        <div class="flex items-center gap-2">
          <span class="w-8 text-xs font-medium text-muted-foreground">Max</span>
          <input
            type="number" min="0" placeholder="—"
            v-model="currentMaxStr"
            :class="[inputClass, 'w-20 text-right font-medium']"
          />
          <span class="text-xs text-muted-foreground">{{ statUnit }}</span>
          <IconButton
            v-if="maxValue != null"
            size="sm"
            aria-label="Clear max"
            @click="currentMaxStr = ''"
          >
            <IcnX class="size-3.5" />
          </IconButton>
        </div>
      </div>
    </div>
  </div>
</template>
