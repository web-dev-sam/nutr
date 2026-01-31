<script setup lang="ts">
import IconX from '~icons/lucide/x'
import type { FoodEntry } from '../types'
import { formatAmount } from '@/utils/food'

defineProps<{
  todaysEntries: FoodEntry[]
  pendingDelete: string | null
}>()

defineEmits<{
  handleDeleteClick: [id: string, event: Event]
}>()
</script>

<template>
  <div class="space-y-4">
    <div
      v-for="entry in todaysEntries"
      :key="entry.id"
      class="bg-white/50 backdrop-blur-xl rounded-3xl px-6 py-3 border border-white/30 shadow-xl shadow-black/8 hover:shadow-2xl hover:shadow-black/12 hover:bg-white/60 transition-all duration-300 group"
    >
      <div class="flex items-center justify-between">
        <div class="flex-1">
          <div class="flex justify-between font-medium text-gray-800 text-lg">
            <div>
              <span class="inline-block w-10">
                <ruby class="text-gray-400">
                  <rb class="text-sm">{{ formatAmount(entry.amountEaten) }}g</rb>
                  <rt>Total</rt>
                </ruby>
              </span>
              {{ entry.name }}
            </div>
            <div>
              <span v-if="entry.kcal" class="text-gray-400 ml-3">
                <ruby>
                  <rb class="text-sm">{{ Math.round(entry.kcal) || 0 }}</rb>
                  <rt>kcal</rt>
                </ruby>
              </span>
              <span class="text-gray-400 mx-3">
                <ruby>
                  <rb class="text-sm">{{ entry.protein }}</rb>
                  <rt>Protein</rt>
                </ruby>
              </span>
            </div>
          </div>
        </div>
        <button
          @click="$emit('handleDeleteClick', entry.id, $event)" 
          :class="[
            'w-8 h-8 flex items-center justify-center rounded-xl transition-all duration-300 opacity-100 md:opacity-0 md:group-hover:opacity-100',
            pendingDelete === entry.id
              ? 'text-red-500 scale-110'
              : 'text-gray-400 hover:text-rose-500'
          ]"
        >
          <IconX :class="[
            'transition-all duration-300',
            pendingDelete === entry.id ? 'w-6 h-6' : 'w-5 h-5'
          ]" />
        </button>
      </div>
    </div>
  </div>
</template>