<script setup lang="ts">
import type { UseSwipeDirection } from '@vueuse/core'
import { usePointerSwipe } from '@vueuse/core'
import { computed, shallowRef, useTemplateRef } from 'vue'
import type { FoodEntry } from '../types'
import { formatAmount } from '@/utils/food'
import IconDelete02 from '~icons/hugeicons/delete-02'
import IconEdit02 from '~icons/hugeicons/edit-02'
import { useFoodEntries } from '@/composables/useFoodEntries'

const props = defineProps<{
  entry: FoodEntry
}>()

const emit = defineEmits<{
  (event: 'deleteEntry', id: string): void
  (event: 'editEntry', id: string): void
}>()

const target = useTemplateRef('target')
const container = useTemplateRef('container')

const translateX = shallowRef(0)

const containerWidth = computed(() => container.value?.offsetWidth)
const opacity = computed(() => {
  if (!containerWidth.value) return 1
  if (translateX.value >= 0) return 1
  const progress = Math.abs(translateX.value) / containerWidth.value
  return Math.max(0, 1 - progress)
})

const { selectedItems, todaysEntries } = useFoodEntries()
const { distanceX, isSwiping, direction } = usePointerSwipe(target, {
  disableTextSelect: true,
  onSwipe(e: PointerEvent) {
    const threshold = 30
    const absDistance = Math.abs(distanceX.value)
    if (absDistance > threshold) {
      translateX.value = -distanceX.value
    } else {
      translateX.value = 0
    }
  },
  onSwipeEnd(e: PointerEvent, direction: UseSwipeDirection) {
    if (
      distanceX.value > 0 &&
      containerWidth.value &&
      distanceX.value / containerWidth.value >= 0.5
    ) {
      translateX.value = -containerWidth.value
      // Delete after animation
      setTimeout(() => {
        emit('deleteEntry', props.entry.id)
      }, 200)
    } else if (
      distanceX.value < 0 &&
      containerWidth.value &&
      Math.abs(distanceX.value) / containerWidth.value >= 0.5
    ) {
      // Right action placeholder - easily add here
      emit('editEntry', props.entry.id)
      translateX.value = 0
    } else {
      translateX.value = 0
    }
  },
})

function onEntryClick() {
  if (todaysEntries.value.length > 1) {
    if (selectedItems.value.has(props.entry.id)) {
      selectedItems.value.delete(props.entry.id)
    } else {
      selectedItems.value.add(props.entry.id)
    }
  }
}
</script>

<template>
  <div
    ref="container"
    class="relative overflow-hidden"
    :class="{
      'bg-red-500': direction === 'left',
      'bg-[#4962fd]': direction === 'right',
    }"
    @click="onEntryClick"
  >
    <div
      ref="target"
      class="relative z-10 border-t border-border bg-background px-4 py-3"
      :class="{
        'bg-[#4962fd]/20!': selectedItems.has(props.entry.id),
      }"
      :style="{
        transform: `translateX(${translateX}px)`,
        opacity,
        transition: isSwiping ? 'none' : 'transform 0.2s ease, opacity 0.2s ease',
      }"
    >
      <div class="flex items-center justify-between">
        <div class="flex-1">
          <div class="flex justify-between text-lg font-medium">
            <div>
              <div>
                <div class="text-left leading-tight">{{ props.entry.name }}</div>
                <div class="text-xs text-left text-muted">{{ formatAmount(props.entry.amountEaten) }}g ({{ Math.round(props.entry.kcalEaten!) || 0 }}kcal)</div>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-muted">
                <div>
                  <div class="text-xs leading-tight">Protein</div>
                  <div class="text-sm">{{ props.entry.proteinEaten || 0 }}</div>
                </div>
              </span>
              <span class="text-muted">
                <div>
                  <div class="text-xs leading-tight text-nowrap">Sat. Fat</div>
                  <div class="text-sm">{{ props.entry.saturatedFatsEaten || 0 }}</div>
                </div>
              </span>
              <span class="text-muted">
                <div>
                  <div class="text-xs leading-tight">Sugars</div>
                  <div class="text-sm">{{ props.entry.sugarsEaten || 0 }}</div>
                </div>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="absolute inset-y-0 left-0 ml-4 flex items-center" v-if="isSwiping">
      <IconEdit02
        class="text-lg text-white transition-opacity"
        :class="{
          'opacity-100': direction === 'right',
          'opacity-0': direction !== 'right',
        }"
      />
    </div>
    <div class="absolute inset-y-0 right-0 mr-4 flex items-center" v-if="isSwiping">
      <IconDelete02
        class="text-lg text-white transition-opacity"
        :class="{
          'opacity-100': direction === 'left',
          'opacity-0': direction !== 'left',
        }"
      />
    </div>
  </div>
</template>
