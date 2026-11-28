<script setup lang="ts">
import { computed } from 'vue'
import type { FoodEntry } from '@/types'
import { calcEntryNutrients } from '@/utils/nutrition'
import { roundGrams } from '@/utils/math'
import OutlineButton from './ui/OutlineButton.vue'
import HoldDeleteButton from './ui/HoldDeleteButton.vue'
import IcnPencil from '~icons/lucide/pencil'
import IcnTrash from '~icons/lucide/trash-2'
import IcnCheck from '~icons/lucide/check'
import IcnBeef from '~icons/lucide/beef'
import IcnWheat from '~icons/lucide/wheat'
import IcnDroplet from '~icons/lucide/droplet'
import IcnLeaf from '~icons/lucide/leaf'

const props = defineProps<{
  entry: FoodEntry
  selectionMode?: boolean
  selected?: boolean
  active?: boolean
}>()
const emit = defineEmits<{ edit: []; delete: []; toggleSelect: []; activate: [] }>()

const isPortion = computed(() => props.entry.groupId != null)

const nutrients = computed(() => calcEntryNutrients(props.entry))
const protein = () => roundGrams(nutrients.value.protein)
const fiber = () => (nutrients.value.fiber != null ? roundGrams(nutrients.value.fiber) : null)
const carbs = () => (nutrients.value.carbs != null ? roundGrams(nutrients.value.carbs) : null)
const fat = () => (nutrients.value.fat != null ? roundGrams(nutrients.value.fat) : null)
const kcal = () => (nutrients.value.kcal != null ? Math.round(nutrients.value.kcal) : null)

// Protein always shows; the rest only when present and non-zero.
const macros = computed(() =>
  [
    { key: 'pro', icon: IcnBeef, value: protein() },
    { key: 'carb', icon: IcnWheat, value: carbs() },
    { key: 'fat', icon: IcnDroplet, value: fat() },
    { key: 'fib', icon: IcnLeaf, value: fiber() },
  ].filter((m) => m.key === 'pro' || m.value),
)
</script>

<template>
  <div
    class="rounded-lg px-3 py-2.5 cursor-pointer transition-colors duration-100"
    :class="active ? 'bg-foreground/[0.06]' : 'hover:bg-muted active:bg-muted'"
    @click="selectionMode ? emit('toggleSelect') : emit('activate')"
  >
    <div class="flex items-start gap-3">
      <div
        v-if="selectionMode"
        class="mt-0.5 size-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors duration-100"
        :class="selected ? 'bg-primary border-primary text-primary-foreground' : 'border-foreground/25 bg-card'"
      >
        <IcnCheck v-if="selected" class="size-3" />
      </div>

      <div class="flex-1 min-w-0">
        <div class="flex items-start justify-between gap-2">
          <span class="font-medium text-sm leading-snug truncate">{{ entry.name }}</span>
          <span v-if="kcal()" class="text-sm text-muted-foreground tabular-nums shrink-0">{{ kcal() }} kcal</span>
        </div>

        <div class="flex items-center justify-between mt-1">
          <span class="text-xs text-muted-foreground tabular-nums">
            <template v-if="isPortion">
              {{ Math.round((entry.percentage ?? 0) * 100) }}% of batch · {{ Math.round(entry.amountEaten) }}g
            </template>
            <template v-else>
              {{ Math.round(entry.amountEaten) }}g
            </template>
          </span>
          <span class="flex items-center gap-2.5 text-xs text-muted-foreground tabular-nums">
            <span v-for="m in macros" :key="m.key" class="flex items-center gap-1">
              <component :is="m.icon" class="size-3 opacity-70" />
              <!-- Trim to cap height so flex centering aligns the digits with the icon -->
              <span class="[text-box:trim-both_cap_alphabetic]">{{ m.value }}g</span>
            </span>
          </span>
        </div>

        <div v-if="active && !selectionMode" class="flex gap-2 mt-2.5">
          <OutlineButton @click.stop="emit('edit')">
            <IcnPencil class="size-3.5" />
            Edit
          </OutlineButton>
          <HoldDeleteButton @delete="emit('delete')">
            <IcnTrash class="size-3.5" />
            Delete
          </HoldDeleteButton>
        </div>
      </div>
    </div>
  </div>
</template>
