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
  totalCost,
  totalFiber,
  totalSalt,
  selectedItems,
  eatenSugarRecommendation,
  eatenSaturatedFatRecommendation,
  eatenFiberRecommendation,
  eatenSaltRecommendation,
  displayMode,
  shownBadStat,
  fullyEnteredCosts,
  costPerMode,
  editMode,
  proteinGoal,
  tdee,
} = useFoodEntries()
const { formattedDate } = useDateNavigation()

const badStatColor = computed(() => {
  if (shownBadStat.value === BAD_STAT.SATURATED_FATS) {
    return eatenSaturatedFatRecommendation.value === 'Moderate'
      ? 'bg-yellow-600'
      : eatenSaturatedFatRecommendation.value === 'High'
        ? 'bg-red-600'
        : ''
  } else if (shownBadStat.value === BAD_STAT.SUGARS) {
    return eatenSugarRecommendation.value === 'Moderate'
      ? 'bg-yellow-600'
      : eatenSugarRecommendation.value === 'High'
        ? 'bg-red-600'
        : ''
  } else if (shownBadStat.value === BAD_STAT.SALT) {
    return eatenSaltRecommendation.value === 'Moderate'
      ? 'bg-yellow-600'
      : eatenSaltRecommendation.value === 'High'
        ? 'bg-red-600'
        : ''
  } else if (shownBadStat.value === BAD_STAT.FIBER) {
    // For fiber, higher is better, so "High" is actually good
    return eatenFiberRecommendation.value === 'Low'
      ? 'bg-yellow-600'
      : eatenFiberRecommendation.value === 'Not enough'
        ? 'bg-red-600'
        : ''
  }
  return ''
})

function toggleBadStats() {
  if (shownBadStat.value === BAD_STAT.SATURATED_FATS) {
    shownBadStat.value = BAD_STAT.SUGARS
  } else if (shownBadStat.value === BAD_STAT.SUGARS) {
    shownBadStat.value = BAD_STAT.SALT
  } else if (shownBadStat.value === BAD_STAT.SALT) {
    shownBadStat.value = BAD_STAT.FIBER
  } else {
    shownBadStat.value = BAD_STAT.SATURATED_FATS
  }

  // Update displayMode based on the stat being shown
  if (shownBadStat.value === BAD_STAT.FIBER) {
    displayMode.value = 'good'
  } else {
    displayMode.value = 'bad'
  }
}

function toggleProfileMode() {
  if (editMode.value === 'profile') {
    editMode.value = 'save'
  } else {
    editMode.value = 'profile'
  }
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
      <div v-if="displayMode === 'good' || displayMode === 'cost'">
        <div class="text-lg leading-8 font-black select-none">FIBER</div>
        <div class="text-xl font-black">{{ totalFiber.toFixed(1) }}</div>
        <div class="text-xs font-medium opacity-60">{{ eatenFiberRecommendation }}</div>
      </div>
      <div v-else-if="displayMode === 'bad' && shownBadStat === 'saturatedFats'">
        <div class="text-lg leading-8 font-black whitespace-nowrap select-none">SFAT</div>
        <div class="text-xl font-black">{{ totalSaturatedFats.toFixed(1) }}</div>
        <div class="text-xs font-medium opacity-60">{{ eatenSaturatedFatRecommendation }}</div>
      </div>
      <div v-else-if="displayMode === 'bad' && shownBadStat === 'sugars'">
        <div class="text-lg leading-8 font-black select-none">SUGAR</div>
        <div class="text-xl font-black">{{ totalSugar.toFixed(1) }}</div>
        <div class="text-xs font-medium opacity-60">{{ eatenSugarRecommendation }}</div>
      </div>
      <div v-else-if="displayMode === 'bad' && shownBadStat === 'salt'">
        <div class="text-lg leading-8 font-black select-none">SALT</div>
        <div class="text-xl font-black">{{ totalSalt?.toFixed(1) || '0.0' }}</div>
        <div class="text-xs font-medium opacity-60">{{ eatenSaltRecommendation }}</div>
      </div>
    </div>
    <div
      @mousedown="toggleProfileMode"
      class="flex basis-[35vw] flex-col justify-start pt-8 pb-3 md:basis-[25vw]"
      clickable
    >
      <div class="text-2xl leading-8 font-black select-none">PROTEIN</div>
      <div class="text-4xl font-black">{{ totalProtein.toFixed(1) }}</div>
      <div class="text-xs font-medium opacity-60">of {{ proteinGoal.toFixed(1) }}g</div>
    </div>
    <div class="flex basis-[30vw] flex-col justify-start pt-8 pb-3 md:basis-[25vw]">
      <div class="text-lg leading-8 font-black select-none">KCAL</div>
      <div class="text-xl font-black">{{ totalKcal.toFixed(0) }}</div>
      <div class="text-xs font-medium opacity-60" v-if="displayMode === 'cost'">
        €{{ totalCost.toFixed(2) }}
        <span
          v-if="totalProtein !== 0 && totalKcal !== 0"
          :class="{
            'text-[0.6rem] opacity-50': !fullyEnteredCosts,
          }"
          >({{
            costPerMode === 'protein'
              ? totalProtein === 0 ? '-' : ((totalCost * 1000) / totalProtein).toFixed(0) + 'P'
              : totalKcal === 0 ? '-' : ((totalCost * 1000) / totalKcal).toFixed(0) + 'K'
          }})</span
        >
      </div>
      <div class="text-xs font-medium opacity-60" v-else>
        of {{ tdee.toFixed(0) }}kcal
      </div>
    </div>
  </div>
</template>
