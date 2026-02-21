<script setup lang="ts">
import { computed, ref, nextTick } from 'vue'
import { useFoodEntries } from '@/composables/useFoodEntries'
import { useDateNavigation } from '@/composables/useDateNavigation'

const {
  totalProtein,
  totalKcal,
  totalFiber,
  proteinGoal,
  proteinGoalOverride,
  fiberGoal,
} = useFoodEntries()
const { formattedDate } = useDateNavigation()

// Editable goals
const editingProteinGoal = ref(false)
const editingFiberGoal = ref(false)
const proteinGoalInput = ref<HTMLInputElement | null>(null)
const fiberGoalInput = ref<HTMLInputElement | null>(null)

const effectiveProteinGoal = computed(() =>
  proteinGoalOverride.value !== null ? ~~proteinGoalOverride.value : ~~proteinGoal.value,
)

const proteinProgress = computed(() =>
  Math.min(totalProtein.value / effectiveProteinGoal.value, 1),
)

const fiberProgress = computed(() =>
  Math.min(totalFiber.value / fiberGoal.value, 1),
)

const BG = 'hsl(123, 39%, 40%)'

// Bottom layer: solid white text — visible on the filled (left) side
const solidStyle = { color: 'white' }

// Top layer: gradient clip — left side = bg color (hides white below = nothing shows),
// right side = transparent (white below shows through = solid white text).
// Wait, we want left=filled=white, right=outline only.
// So top layer covers with bg color on the RIGHT to hide the solid white,
// leaving only the text-shadow outline there.
// gradient: transparent on left (show white below), bg-color on right (hide white below)
function maskStyle(progress: number) {
  const pct = (progress * 100).toFixed(2)
  return {
    backgroundImage: `linear-gradient(to right, transparent ${pct}%, ${BG} ${pct}%)`,
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    color: 'transparent',
  }
}

// Outline layer: sits behind the solid layer, white shadow only (no fill color so shadow bleeds through mask)
const outlineStyle = {
  color: 'transparent',
  textShadow: [
    '-1.5px -1.5px 0 white', ' 1.5px -1.5px 0 white',
    '-1.5px  1.5px 0 white', ' 1.5px  1.5px 0 white',
    '-1.5px     0 0 white',  ' 1.5px     0 0 white',
    '    0 -1.5px 0 white',  '    0  1.5px 0 white',
  ].join(', '),
}

const proteinMaskStyle = computed(() => maskStyle(proteinProgress.value))
const fiberMaskStyle = computed(() => maskStyle(fiberProgress.value))

function startEditProteinGoal() {
  editingProteinGoal.value = true
  nextTick(() => {
    proteinGoalInput.value?.focus()
    proteinGoalInput.value?.select()
  })
}

function commitProteinGoal(e: Event) {
  const val = parseFloat((e.target as HTMLInputElement).value)
  if (!isNaN(val) && val > 0) {
    proteinGoalOverride.value = val
  }
  editingProteinGoal.value = false
}

function startEditFiberGoal() {
  editingFiberGoal.value = true
  nextTick(() => {
    fiberGoalInput.value?.focus()
    fiberGoalInput.value?.select()
  })
}

function commitFiberGoal(e: Event) {
  const val = parseFloat((e.target as HTMLInputElement).value)
  if (!isNaN(val) && val > 0) {
    fiberGoal.value = val
  }
  editingFiberGoal.value = false
}
</script>

<template>
  <div class="flex h-full flex-col items-center justify-center gap-36 select-none" style="color: white">
    <!-- Date -->
    <div class="absolute top-4 left-1/2 -translate-x-1/2 text-sm font-medium opacity-60">
      {{ formattedDate }}
    </div>

    <!-- PROTEIN -->
    <div class="flex flex-col items-center gap-0">
      <div class="text-lg font-black uppercase tracking-widest opacity-60">Protein</div>
      <div class="relative text-[clamp(4rem,22vw,9rem)] font-black leading-none tracking-tight">
        <span class="select-none" :style="outlineStyle" aria-hidden="true">{{ totalProtein.toFixed(0) }}</span>
        <span class="absolute inset-0 select-none" :style="solidStyle" aria-hidden="true">{{ totalProtein.toFixed(0) }}</span>
        <span class="absolute inset-0 select-none" :style="proteinMaskStyle" aria-hidden="true">{{ totalProtein.toFixed(0) }}</span>
      </div>
      <div class="flex items-center gap-8 text-white/50 text-sm font-medium mt-1">
        <span>{{ totalKcal.toFixed(0) }} kcal</span>
        <span data-editable-goal>
          /
          <span
            v-if="!editingProteinGoal"
            class="underline decoration-dotted cursor-pointer text-white/70"
            @click.stop="startEditProteinGoal"
          >{{ effectiveProteinGoal }}g</span>
          <input
            v-else
            ref="proteinGoalInput"
            type="number"
            :value="effectiveProteinGoal"
            class="w-14 bg-transparent border-none text-white text-center outline-none"
            @blur="commitProteinGoal"
            @keyup.enter="commitProteinGoal"
            @click.stop
          />
        </span>
      </div>
    </div>

    <!-- FIBER -->
    <div class="flex flex-col items-center gap-0">
      <div class="text-lg font-black uppercase tracking-widest opacity-60">Fiber</div>
      <div class="relative text-[clamp(4rem,22vw,9rem)] font-black leading-none tracking-tight">
        <span class="select-none" :style="outlineStyle" aria-hidden="true">{{ totalFiber.toFixed(0) }}</span>
        <span class="absolute inset-0 select-none" :style="solidStyle" aria-hidden="true">{{ totalFiber.toFixed(0) }}</span>
        <span class="absolute inset-0 select-none" :style="fiberMaskStyle" aria-hidden="true">{{ totalFiber.toFixed(0) }}</span>
      </div>
      <div class="flex items-center gap-2 text-white/50 text-sm font-medium mt-1">
        <span data-editable-goal>
          /
          <span
            v-if="!editingFiberGoal"
            class="underline decoration-dotted cursor-pointer text-white/50"
            @click.stop="startEditFiberGoal"
          >{{ fiberGoal }}g</span>
          <input
            v-else
            ref="fiberGoalInput"
            type="number"
            :value="fiberGoal"
            class="w-14 bg-transparent border-none text-white text-center outline-none"
            @blur="commitFiberGoal"
            @keyup.enter="commitFiberGoal"
            @click.stop
          />
        </span>
      </div>
    </div>
  </div>
</template>
