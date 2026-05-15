<script setup lang="ts">
import type { FoodGroup } from '@/types'
import IcnTrash from '~icons/lucide/trash-2'

const props = defineProps<{
  group: FoodGroup
  isActive: boolean
  consumedPct: number
}>()
const emit = defineEmits<{ logPortion: []; delete: [] }>()

const r = (n: number) => Math.round(n)
</script>

<template>
  <div class="px-5 py-4 border-b border-gray-100">
    <div class="flex items-start justify-between gap-3">
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2">
          <span class="font-semibold text-sm truncate">{{ group.name }}</span>
          <span
            v-if="!isActive"
            class="text-[10px] font-semibold uppercase tracking-widest text-gray-400 border border-gray-200 px-1 shrink-0"
          >
            Expired
          </span>
        </div>
        <div class="text-xs text-gray-400 mt-0.5">
          {{ r(group.totalWeight) }}g batch · {{ group.proteinPer100g }}g/100g PRO
          <template v-if="group.kcalPer100g"> · {{ group.kcalPer100g }} kcal/100g</template>
        </div>
        <div v-if="isActive" class="text-xs text-gray-400 mt-0.5">
          {{ r(consumedPct * 100) }}% consumed · {{ r((1 - consumedPct) * 100) }}% remaining
        </div>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <button
          v-if="isActive"
          class="border border-black px-3 py-1.5 text-xs font-bold uppercase tracking-wide active:bg-black active:text-white transition-colors"
          @click="emit('logPortion')"
        >
          Log
        </button>
        <button
          class="border border-red-200 text-red-500 px-2 py-1.5 active:bg-red-50 transition-colors"
          @click="emit('delete')"
        >
          <IcnTrash class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  </div>
</template>
