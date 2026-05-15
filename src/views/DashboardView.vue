<script setup lang="ts">
import { computed } from 'vue'
import { useFoodEntries } from '@/composables/useFoodEntries'
import { useDateNavigation } from '@/composables/useDateNavigation'
import { useProfile } from '@/composables/useProfile'
import DateHeader from '@/components/ui/DateHeader.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'

const { totalProtein, totalKcal, totalFiber } = useFoodEntries()
const { formattedDate, isToday, previousDay, nextDay, goToToday } = useDateNavigation()
const { proteinGoal, fiberGoal, tdee } = useProfile()

const proteinPct = computed(() => Math.min(100, (totalProtein.value / proteinGoal.value) * 100))
const fiberPct = computed(() => Math.min(100, (totalFiber.value / fiberGoal.value) * 100))

const r = (n: number) => Math.round(n)
</script>

<template>
  <div class="min-h-full px-5 pb-8">
    <DateHeader
      class="pb-8"
      :formatted-date="formattedDate"
      :is-today="isToday"
      @prev="previousDay"
      @next="nextDay"
      @today="goToToday"
    />

    <div class="mb-10">
      <div class="flex items-baseline justify-between mb-2">
        <div class="flex items-baseline gap-0.5">
          <span class="text-7xl font-black leading-none tracking-tight">{{ r(totalProtein) }}</span>
          <span class="text-3xl font-black">g</span>
        </div>
        <span class="text-xs font-bold uppercase tracking-widest text-gray-400 self-start mt-2">
          Protein
        </span>
      </div>
      <ProgressBar :pct="proteinPct" />
      <div class="flex justify-end mt-1.5">
        <span class="text-[10px] font-medium text-gray-400">Goal: {{ proteinGoal }}g</span>
      </div>
    </div>

    <div class="mb-10">
      <div class="flex items-baseline justify-between mb-2">
        <div class="flex items-baseline gap-0.5">
          <span class="text-6xl font-black leading-none tracking-tight">{{ r(totalFiber) }}</span>
          <span class="text-2xl font-black">g</span>
        </div>
        <span class="text-xs font-bold uppercase tracking-widest text-gray-400 self-start mt-2">
          Fiber
        </span>
      </div>
      <ProgressBar :pct="fiberPct" color="bg-accent" />
      <div class="flex justify-end mt-1.5">
        <span class="text-[10px] font-medium text-gray-400">Goal: {{ fiberGoal }}g</span>
      </div>
    </div>

    <div class="border-t border-gray-100 pt-6 space-y-4">
      <div class="flex items-center justify-between">
        <span class="text-sm text-gray-500">Calories</span>
        <span class="text-sm font-bold"
          >{{ r(totalKcal).toLocaleString() }}
          <span class="font-normal text-gray-400">/ {{ tdee.toLocaleString() }} kcal</span>
        </span>
      </div>
    </div>
  </div>
</template>
