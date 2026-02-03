<script setup lang="ts">
import { useFoodEntries } from '@/composables/useFoodEntries'
import { useDateNavigation } from '@/composables/useDateNavigation'
import { BAD_STAT, type BadStat } from '../types'
import { ref } from 'vue'

const { totalProtein, totalSaturatedFats, totalSugar, totalKcal, selectedItems } = useFoodEntries()
const { formattedDate } = useDateNavigation()
const shownBadStat = ref<BadStat>(BAD_STAT.SATURATED_FATS)

function toggleBadStats() {
  shownBadStat.value =
    shownBadStat.value === BAD_STAT.SATURATED_FATS ? BAD_STAT.SUGARS : BAD_STAT.SATURATED_FATS
}
</script>

<template>
  <div class="relative flex h-32 items-stretch justify-between text-center" style="background: hsl(123, 39%, 57%); color: white; border-radius: 0 0 2rem 2rem;">
    <div class="absolute top-2.5 left-1/2 -translate-x-1/2 text-xs font-medium opacity-60">
      {{ formattedDate }}
    </div>
    <span @mousedown="toggleBadStats" class="flex-1"></span>
    <div
      @mousedown="toggleBadStats"
      class="flex basis-[30vw] cursor-default flex-col justify-center pt-4 pb-3 md:basis-[25vw]"
    >
      <div v-if="shownBadStat === 'saturatedFats'">
        <div class="text-lg whitespace-nowrap select-none font-black">SFAT</div>
        <div class="text-xl font-black">{{ totalSaturatedFats.toFixed(1) }}</div>
      </div>
      <div v-else>
        <div class="text-lg select-none font-black">SUGAR</div>
        <div class="text-xl font-black">{{ totalSugar.toFixed(1) }}</div>
      </div>
    </div>
    <div
      @mousedown="selectedItems.clear()"
      class="flex basis-[35vw] flex-col justify-center pt-4 pb-3 md:basis-[25vw]"
    >
      <div class="text-2xl select-none font-black">PROTEIN</div>
      <div class="text-4xl font-black">{{ totalProtein.toFixed(1) }}</div>
    </div>
    <div class="flex basis-[30vw] flex-col justify-center pt-4 pb-3 md:basis-[25vw]">
      <div class="text-lg select-none font-black">KCAL</div>
      <div class="text-xl font-black">{{ totalKcal.toFixed(0) }}</div>
    </div>
    <span class="flex-1"></span>
  </div>
</template>
