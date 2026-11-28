<script setup lang="ts">
import IcnChevLeft from '~icons/lucide/chevron-left'
import IcnChevRight from '~icons/lucide/chevron-right'
import IconButton from './IconButton.vue'

defineProps<{
  formattedDate: string
  isToday: boolean
}>()

const emit = defineEmits<{ prev: []; next: []; today: [] }>()
</script>

<template>
  <div class="flex items-center justify-between gap-2 pt-12 pb-3">
    <h1
      class="min-w-0 truncate text-xl font-semibold cursor-pointer"
      :class="!isToday && 'text-foreground/70'"
      @click="emit('today')"
    >
      {{ formattedDate }}
    </h1>
    <div class="flex items-center gap-1">
      <IconButton aria-label="Previous day" @click="emit('prev')">
        <IcnChevLeft class="size-4" />
      </IconButton>
      <IconButton aria-label="Next day" @click="emit('next')">
        <IcnChevRight class="size-4" />
      </IconButton>
    </div>
  </div>
</template>
