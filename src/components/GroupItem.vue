<script setup lang="ts">
import type { FoodGroup } from '@/types'
import OutlineButton from './ui/OutlineButton.vue'
import HoldDeleteButton from './ui/HoldDeleteButton.vue'
import IcnTrash from '~icons/lucide/trash-2'

defineProps<{
  group: FoodGroup
  isActive: boolean
}>()
const emit = defineEmits<{ logPortion: []; delete: [] }>()
</script>

<template>
  <div class="flex items-center gap-3 rounded-lg px-3 py-1.5 transition-colors duration-100 hover:bg-muted">
    <span
      class="flex-1 min-w-0 font-medium text-sm truncate"
      :class="!isActive && 'text-muted-foreground'"
    >{{ group.name }}</span>
    <OutlineButton v-if="isActive" size="xs" @click="emit('logPortion')">
      Log
    </OutlineButton>
    <HoldDeleteButton size="xs" aria-label="Delete group" @delete="emit('delete')">
      <IcnTrash class="size-3.5" />
    </HoldDeleteButton>
  </div>
</template>
