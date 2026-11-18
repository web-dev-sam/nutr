<script setup lang="ts">
import IcnChevLeft from '~icons/lucide/chevron-left'
import IcnChevRight from '~icons/lucide/chevron-right'

defineProps<{
  formattedDate: string
  isToday: boolean
}>()

const emit = defineEmits<{ prev: []; next: []; today: [] }>()
</script>

<template>
  <div class="flex items-center justify-between pt-12 pb-4">
    <div class="flex items-center gap-2">
      <h1
        class="text-xl font-black cursor-pointer"
        :class="!isToday && 'text-gray-600'"
        @click="emit('today')"
      >
        {{ formattedDate }}
      </h1>
    </div>
    <div class="flex items-center gap-2">
      <button
        class="w-11 h-11 flex items-center justify-center border border-gray-300 text-gray-500 active:bg-gray-100 transition-colors"
        aria-label="Previous day"
        @click="emit('prev')"
      >
        <IcnChevLeft class="w-5 h-5" />
      </button>
      <button
        class="w-11 h-11 flex items-center justify-center border border-gray-300 text-gray-500 active:bg-gray-100 transition-colors"
        aria-label="Next day"
        @click="emit('next')"
      >
        <IcnChevRight class="w-5 h-5" />
      </button>
    </div>
  </div>
</template>
