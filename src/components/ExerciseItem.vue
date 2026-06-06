<script setup lang="ts">
import { ref } from 'vue'
import type { ExerciseEntry } from '@/types'
import HoldDeleteButton from './ui/HoldDeleteButton.vue'
import IcnFlame from '~icons/lucide/flame'
import IcnTrash from '~icons/lucide/trash-2'

defineProps<{ entry: ExerciseEntry }>()
const emit = defineEmits<{ delete: [] }>()

const active = ref(false)
</script>

<template>
  <div
    class="px-5 py-4 border-b border-gray-100 cursor-pointer"
    :class="active ? 'bg-gray-100' : 'active:bg-gray-100'"
    @click="active = !active"
  >
    <div class="flex items-start gap-3">
      <div class="flex-1 min-w-0">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <IcnFlame class="w-3.5 h-3.5 text-orange-400 shrink-0" />
            <span class="font-semibold text-sm">Exercise</span>
          </div>
          <span class="text-sm font-bold text-orange-500">−{{ entry.kcalBurned }} kcal</span>
        </div>

        <div v-if="active" class="flex gap-2 mt-3">
          <HoldDeleteButton @delete="emit('delete')">
            <IcnTrash class="w-3 h-3" />
            Delete
          </HoldDeleteButton>
        </div>
      </div>
    </div>
  </div>
</template>
