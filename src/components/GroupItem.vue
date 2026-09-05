<script setup lang="ts">
import type { FoodGroup } from '@/types'
import OutlineButton from './ui/OutlineButton.vue'
import HoldDeleteButton from './ui/HoldDeleteButton.vue'
import Badge from './ui/Badge.vue'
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
          <Badge v-if="!isActive" text="Expired" />
        </div>
        <div class="text-xs text-gray-400 mt-0.5">
          {{ r(group.totalWeight) }}g batch · {{ group.proteinPer100g }}g/100g PRO
          <template v-if="group.kcalPer100g"> · {{ group.kcalPer100g }} kcal/100g</template>
          <template v-if="group.carbsPer100g"> · {{ group.carbsPer100g }}g/100g CARB</template>
          <template v-if="group.fatPer100g"> · {{ group.fatPer100g }}g/100g FAT</template>
        </div>
        <div v-if="isActive" class="text-xs text-gray-400 mt-0.5">
          {{ r(consumedPct * 100) }}% consumed · {{ r((1 - consumedPct) * 100) }}% remaining
        </div>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <OutlineButton v-if="isActive" variant="primary" @click="emit('logPortion')">
          Log
        </OutlineButton>
        <HoldDeleteButton size="xs" @delete="emit('delete')">
          <IcnTrash class="w-3.5 h-3.5" />
        </HoldDeleteButton>
      </div>
    </div>
  </div>
</template>
