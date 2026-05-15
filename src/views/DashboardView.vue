<script setup lang="ts">
import { computed } from 'vue'
import { useFoodEntries } from '@/composables/useFoodEntries'
import { useDateNavigation } from '@/composables/useDateNavigation'
import { useProfile } from '@/composables/useProfile'
import IcnCalendar from '~icons/lucide/calendar'
import IcnChevLeft from '~icons/lucide/chevron-left'
import IcnChevRight from '~icons/lucide/chevron-right'

const { totalProtein, totalKcal, totalFiber } = useFoodEntries()
const { formattedDate, isToday, previousDay, nextDay, goToToday } = useDateNavigation()
const { proteinGoal, fiberGoal, tdee } = useProfile()

const proteinPct = computed(() => Math.min(100, (totalProtein.value / proteinGoal.value) * 100))
const fiberPct = computed(() => Math.min(100, (totalFiber.value / fiberGoal.value) * 100))

const r = (n: number) => Math.round(n)
</script>

<template>
  <div class="min-h-full px-5 pb-8">
    <div class="flex items-center justify-between pt-12 pb-8">
      <div class="flex items-center gap-2">
        <IcnCalendar class="w-4 h-4 text-gray-400" />
        <h1
          class="text-xl font-black cursor-pointer"
          :class="!isToday && 'text-gray-600'"
          @click="goToToday"
        >
          {{ formattedDate }}
        </h1>
      </div>
      <div class="flex items-center">
        <button class="p-2 text-gray-400 active:text-black" @click="previousDay">
          <IcnChevLeft class="w-5 h-5" />
        </button>
        <button class="p-2 text-gray-400 active:text-black" @click="nextDay">
          <IcnChevRight class="w-5 h-5" />
        </button>
      </div>
    </div>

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
      <div class="h-2.5 bg-gray-100 w-full overflow-hidden">
        <div
          class="h-full bg-black transition-all duration-500"
          :style="{ width: proteinPct + '%' }"
        />
      </div>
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
      <div class="h-2.5 bg-gray-100 w-full overflow-hidden">
        <div
          class="h-full bg-accent transition-all duration-500"
          :style="{ width: fiberPct + '%' }"
        />
      </div>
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
