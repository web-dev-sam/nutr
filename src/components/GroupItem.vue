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
  <div class="px-5 py-2 border-b border-gray-100 flex items-center gap-3">
    <span
      class="flex-1 min-w-0 font-semibold text-sm truncate"
      :class="!isActive && 'text-gray-400'"
    >{{ group.name }}</span>
    <OutlineButton v-if="isActive" size="xs" class="text-gray-500" @click="emit('logPortion')">
      Log
    </OutlineButton>
    <HoldDeleteButton size="xs" @delete="emit('delete')">
      <IcnTrash class="w-3.5 h-3.5" />
    </HoldDeleteButton>
  </div>
</template>
