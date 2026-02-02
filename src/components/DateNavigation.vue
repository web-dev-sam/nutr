<script setup lang="ts">
import { useDateNavigation } from '@/composables/useDateNavigation'
import IconArrowLeft from '~icons/hugeicons/arrow-left-01'
import IconArrowRight from '~icons/hugeicons/arrow-right-01'

const { formattedDate, previousDay, nextDay, goToToday } = useDateNavigation()
</script>

<template>
  <div class="mb-0 flex h-32 justify-center">
    <button
      @mousedown="previousDay"
      class="flex flex-1 items-center justify-center active:bg-gray-300"
    >
      <IconArrowLeft class="h-6 w-6" />
    </button>
    <button
      @click="goToToday"
      class="flex flex-1 items-center justify-center text-lg active:bg-gray-300"
    >
      {{ formattedDate }}
    </button>
    <button @mousedown="nextDay" class="flex flex-1 items-center justify-center active:bg-gray-300">
      <IconArrowRight class="h-6 w-6" />
    </button>
  </div>
</template>
