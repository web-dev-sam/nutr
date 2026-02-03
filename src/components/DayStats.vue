<script setup lang="ts">
import { useFoodEntries } from '@/composables/useFoodEntries'
import { BAD_STAT, type BadStat } from '../types'
import { ref } from 'vue'

const { totalProtein, totalSaturatedFats, totalSugar, totalKcal, selectedItems } = useFoodEntries()
const shownBadStat = ref<BadStat>(BAD_STAT.SATURATED_FATS)

function toggleBadStats() {
  shownBadStat.value =
    shownBadStat.value === BAD_STAT.SATURATED_FATS ? BAD_STAT.SUGARS : BAD_STAT.SATURATED_FATS
}
</script>

<template>
  <div class="flex h-32 items-stretch justify-between text-center">
    <span @mousedown="toggleBadStats" class="flex-1"></span>
    <div
      @mousedown="toggleBadStats"
      class="flex basis-[30vw] cursor-default flex-col justify-center py-4 md:basis-[25vw]"
    >
      <div v-if="shownBadStat === 'saturatedFats'">
        <div class="text-lg whitespace-nowrap select-none">Sat. Fat</div>
        <div class="text-xl font-black">{{ totalSaturatedFats.toFixed(1) }}g</div>
      </div>
      <div v-else>
        <div class="text-lg select-none">Sugars</div>
        <div class="text-xl font-black">{{ totalSugar.toFixed(1) }}g</div>
      </div>
    </div>
    <div
      @mousedown="selectedItems.clear()"
      class="flex basis-[30vw] flex-col justify-center py-4 md:basis-[25vw]"
    >
      <div class="text-lg select-none">Protein</div>
      <div class="text-4xl font-black">{{ totalProtein.toFixed(1) }}g</div>
    </div>
    <div class="flex basis-[30vw] flex-col justify-center py-4 md:basis-[25vw]">
      <div class="text-lg select-none">Calories</div>
      <div class="text-xl font-black">{{ totalKcal.toFixed(0) }}</div>
    </div>
    <span class="flex-1"></span>
  </div>
</template>
