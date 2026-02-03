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
      class="flex flex-1 items-center justify-center transition-opacity active:opacity-80"
      style="background: transparent; color: #333;"
    >
      <IconArrowLeft class="h-6 w-6" />
    </button>
    <button
      @click="goToToday"
      class="flex flex-1 items-center justify-center text-lg transition-opacity active:opacity-80"
      style="background: transparent; color: #333;"
    >
      {{ formattedDate }}
    </button>
    <button
      @mousedown="nextDay"
      class="flex flex-1 items-center justify-center transition-opacity active:opacity-80"
      style="background: transparent; color: #333;"
    >
      <IconArrowRight class="h-6 w-6" />
    </button>
  </div>
</template>
