<script setup lang="ts">
import { useDateNavigation } from '@/composables/useDateNavigation';
import IconChevronLeft from '~icons/lucide/chevron-left'
import IconChevronRight from '~icons/lucide/chevron-right'

const {
  formattedDate,
  previousDay,
  nextDay,
  goToToday
} = useDateNavigation()
</script>

<template>
  <div class="flex items-center justify-center gap-4 mb-6 md:mb-12">
    <button
      @click="previousDay"
      class="w-12 h-12 bg-white/60 backdrop-blur-lg border border-white/40 rounded-2xl flex items-center justify-center text-gray-600 hover:bg-white/80 hover:text-gray-800 transition-all duration-300 shadow-lg shadow-black/5 hover:shadow-xl hover:shadow-black/10"
    >
      <IconChevronLeft class="w-5 h-5" />
    </button>
    <button
      @click="goToToday"
      class="px-8 py-3 text-lg font-medium text-gray-800 hover:bg-white/40 rounded-2xl transition-all duration-300 min-w-[160px] backdrop-blur-sm"
    >
      {{ formattedDate }}
    </button>
    <button
      @click="nextDay"
      class="w-12 h-12 bg-white/60 backdrop-blur-lg border border-white/40 rounded-2xl flex items-center justify-center text-gray-600 hover:bg-white/80 hover:text-gray-800 transition-all duration-300 shadow-lg shadow-black/5 hover:shadow-xl hover:shadow-black/10"
    >
      <IconChevronRight class="w-5 h-5" />
    </button>
  </div>
</template>