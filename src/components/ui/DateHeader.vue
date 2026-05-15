<script setup lang="ts">
import IcnCalendar from '~icons/lucide/calendar'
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
      <IcnCalendar class="w-4 h-4 text-gray-400" />
      <h1
        class="text-xl font-black cursor-pointer"
        :class="!isToday && 'text-gray-600'"
        @click="emit('today')"
      >
        {{ formattedDate }}
      </h1>
    </div>
    <div class="flex items-center">
      <button class="p-2 text-gray-400 active:text-black" @click="emit('prev')">
        <IcnChevLeft class="w-5 h-5" />
      </button>
      <button class="p-2 text-gray-400 active:text-black" @click="emit('next')">
        <IcnChevRight class="w-5 h-5" />
      </button>
    </div>
  </div>
</template>
