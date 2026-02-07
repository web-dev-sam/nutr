<script setup lang="ts">
import { useFoodEntries } from '@/composables/useFoodEntries'
import { useDateNavigation } from '@/composables/useDateNavigation'
import { BAD_STAT, type BadStat } from '../types'
import { computed, ref } from 'vue'

const {
  totalProtein,
  totalSaturatedFats,
  totalSugar,
  totalKcal,
  selectedItems,
  eatenSugarRecommendation,
  eatenSaturatedFatRecommendation,
} = useFoodEntries()
const { formattedDate } = useDateNavigation()
const shownBadStat = ref<BadStat>(BAD_STAT.SATURATED_FATS)

const badStatColor = computed(() => {
  if (shownBadStat.value === BAD_STAT.SATURATED_FATS) {
    return eatenSaturatedFatRecommendation.value === 'Moderate'
      ? 'bg-yellow-600'
      : eatenSaturatedFatRecommendation.value === 'High'
        ? 'bg-red-600'
        : ''
  } else {
    return eatenSugarRecommendation.value === 'Moderate'
      ? 'bg-yellow-600'
      : eatenSugarRecommendation.value === 'High'
        ? 'bg-red-600'
        : ''
  }
})

function toggleBadStats() {
  shownBadStat.value =
    shownBadStat.value === BAD_STAT.SATURATED_FATS ? BAD_STAT.SUGARS : BAD_STAT.SATURATED_FATS
}
</script>

<template>
  <div
    class="relative flex h-32 items-stretch justify-between text-center"
    style="background: hsl(123, 39%, 57%); color: white; border-radius: 0 0 2rem 2rem"
  >
    <div class="absolute top-3 left-1/2 -translate-x-1/2 text-xs font-medium opacity-60">
      {{ formattedDate }}
    </div>
    <div
      @mousedown="toggleBadStats"
      class="flex basis-[30vw] cursor-default flex-col justify-start rounded-bl-4xl pt-8 pb-3 md:basis-[25vw]"
      :class="badStatColor"
    >
      <div v-if="shownBadStat === 'saturatedFats'">
        <div class="text-lg leading-8 font-black whitespace-nowrap select-none">SFAT</div>
        <div class="text-xl font-black">{{ totalSaturatedFats.toFixed(1) }}</div>
        <div class="text-xs font-medium opacity-60">{{ eatenSaturatedFatRecommendation }}</div>
      </div>
      <div v-else>
        <div class="text-lg leading-8 font-black select-none">SUGAR</div>
        <div class="text-xl font-black">{{ totalSugar.toFixed(1) }}</div>
        <div class="text-xs font-medium opacity-60">{{ eatenSugarRecommendation }}</div>
      </div>
    </div>
    <div
      @mousedown="selectedItems.clear()"
      class="flex basis-[35vw] flex-col justify-start pt-8 pb-3 md:basis-[25vw]"
    >
      <div class="text-2xl leading-8 font-black select-none">PROTEIN</div>
      <div class="text-4xl font-black">{{ totalProtein.toFixed(1) }}</div>
    </div>
    <div class="flex basis-[30vw] flex-col justify-start pt-8 pb-3 md:basis-[25vw]">
      <div class="text-lg leading-8 font-black select-none">KCAL</div>
      <div class="text-xl font-black">{{ totalKcal.toFixed(0) }}</div>
    </div>
  </div>
</template>
