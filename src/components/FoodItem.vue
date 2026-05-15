<script setup lang="ts">
import { computed } from 'vue'
import type { FoodEntry } from '@/types'
import { calcEntryNutrients } from '@/utils/nutrition'
import { roundGrams } from '@/utils/math'
import IcnPencil from '~icons/lucide/pencil'
import IcnTrash from '~icons/lucide/trash-2'
import IcnCheck from '~icons/lucide/check'

const props = defineProps<{
  entry: FoodEntry
  selectionMode?: boolean
  selected?: boolean
  containerEmpty?: boolean
}>()
const emit = defineEmits<{ edit: []; addNext: []; delete: []; toggleSelect: [] }>()

const isOpenContainer = computed(
  () => props.entry.containerStart != null && props.entry.containerEnd == null,
)
const isClosedContainer = computed(
  () => props.entry.containerStart != null && props.entry.containerEnd != null,
)
const isPortion = computed(() => props.entry.groupId != null)
const selectable = computed(() => !isOpenContainer.value)

const nutrients = computed(() => calcEntryNutrients(props.entry))
const protein = () => roundGrams(nutrients.value.protein)
const fiber = () => (nutrients.value.fiber != null ? roundGrams(nutrients.value.fiber) : null)
const kcal = () => (nutrients.value.kcal != null ? Math.round(nutrients.value.kcal) : null)
</script>

<template>
  <div
    class="px-5 py-4 border-b border-gray-100"
    :class="[
      isOpenContainer && 'bg-amber-50',
      selectionMode && selectable && 'cursor-pointer active:bg-gray-50',
    ]"
    @click="selectionMode && selectable ? emit('toggleSelect') : undefined"
  >
    <div class="flex items-start gap-3">
      <!-- Selection checkbox -->
      <div
        v-if="selectionMode"
        class="mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors"
        :class="selected && selectable ? 'bg-black border-black' : 'border-gray-300'"
      >
        <IcnCheck v-if="selected && selectable" class="w-3 h-3 text-white" />
      </div>

      <div class="flex-1 min-w-0">
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-center gap-2 flex-1 min-w-0">
            <span class="font-semibold text-sm leading-snug truncate">{{ entry.name }}</span>
            <span
              v-if="isOpenContainer"
              class="text-[10px] font-bold uppercase tracking-widest text-amber-600 border border-amber-300 px-1 shrink-0"
            >
              Pending
            </span>
            <span
              v-if="entry.startAutoFilled"
              class="text-[10px] text-gray-400 shrink-0"
            >
              auto-filled
            </span>
          </div>
          <span v-if="kcal()" class="text-sm font-bold shrink-0">{{ kcal() }} kcal</span>
        </div>

        <div class="flex items-center justify-between mt-1">
          <span class="text-xs text-gray-400">
            <template v-if="isOpenContainer">
              {{ entry.containerStart }}g → <span class="text-amber-500 font-semibold">?</span>
            </template>
            <template v-else-if="isClosedContainer">
              {{ entry.amountEaten }}g ({{ entry.containerStart }} − {{ entry.containerEnd }})
            </template>
            <template v-else-if="isPortion">
              {{ Math.round((entry.percentage ?? 0) * 100) }}% of batch · {{ Math.round(entry.amountEaten) }}g
            </template>
            <template v-else>
              {{ entry.amountEaten }}g
            </template>
          </span>
          <span v-if="!isOpenContainer" class="text-xs text-gray-400">
            {{ protein() }}g PRO
            <template v-if="fiber()"> · {{ fiber() }}g FIB</template>
          </span>
        </div>

        <div v-if="!selectionMode" class="flex gap-2 mt-3">
          <button
            class="flex items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors"
            :class="isClosedContainer && containerEmpty
              ? 'border-gray-200 text-gray-300 cursor-not-allowed'
              : 'border-gray-300 active:bg-gray-100'"
            :disabled="isClosedContainer && containerEmpty"
            @click.stop="isClosedContainer ? emit('addNext') : emit('edit')"
          >
            <IcnPencil class="w-3 h-3" />
            {{ isOpenContainer ? 'Enter' : isClosedContainer ? 'Add' : 'Edit' }}
          </button>
          <button
            class="flex items-center gap-1.5 border border-red-200 text-red-500 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide active:bg-red-50 transition-colors"
            @click.stop="emit('delete')"
          >
            <IcnTrash class="w-3 h-3" />
            Delete
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
