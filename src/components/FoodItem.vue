<script setup lang="ts">
import type { UseSwipeDirection } from '@vueuse/core'
import { usePointerSwipe } from '@vueuse/core'
import { computed, shallowRef, useTemplateRef } from 'vue'
import type { SavedFoodEntry } from '../types'
import { formatAmount, getAmountEaten } from '@/utils/food'
import IconDelete02 from '~icons/hugeicons/delete-02'
import IconGroup01 from '~icons/hugeicons/group-01'
import IconEdit02 from '~icons/hugeicons/edit-02'
import IconLinkBackward from '~icons/hugeicons/link-backward'
import { useFoodEntries } from '@/composables/useFoodEntries'

const props = defineProps<{
  entry: SavedFoodEntry
  entryId: string
}>()

const emit = defineEmits<{
  (event: 'deleteEntry'): void
  (event: 'editEntry'): void
  (event: 'ungroupEntry'): void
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

const proteinEaten = computed(() => getAmountEaten('protein', props.entry))
const kcalEaten = computed(() => getAmountEaten('kcal', props.entry))
const fiberEaten = computed(() =>
  ((props.entry.fiberPer100g ?? 0) * props.entry.amountEaten) / 100,
)

const nameParts = computed(() => {
  const name = props.entry.name
  const parenIndex = name.indexOf('(')
  if (parenIndex === -1) return { before: name, after: '' }
  return {
    before: name.substring(0, parenIndex),
    after: name.substring(parenIndex),
  }
})

const { selectedItems, todaysEntries } = useFoodEntries()
const { distanceX, isSwiping, direction } = usePointerSwipe(target, {
  disableTextSelect: true,
  onSwipe() {
    const threshold = 30
    const absDistance = Math.abs(distanceX.value)
    if (absDistance > threshold) {
      translateX.value = -distanceX.value
    } else {
      translateX.value = 0
    }
  },
  onSwipeEnd(_e: PointerEvent, _direction: UseSwipeDirection) {
    if (
      distanceX.value > 0 &&
      containerWidth.value &&
      distanceX.value / containerWidth.value >= 0.5
    ) {
      translateX.value = -containerWidth.value
      setTimeout(() => emit('deleteEntry'), 200)
    } else if (
      distanceX.value < 0 &&
      containerWidth.value &&
      Math.abs(distanceX.value) / containerWidth.value >= 0.5
    ) {
      if (props.entry.isGroup) {
        emit('ungroupEntry')
      } else {
        emit('editEntry')
      }
      translateX.value = 0
    } else {
      translateX.value = 0
    }
  },
})

function onEntryClick() {
  if (todaysEntries.value.length > 1) {
    if (selectedItems.value.has(props.entryId)) {
      selectedItems.value.delete(props.entryId)
    } else {
      selectedItems.value.add(props.entryId)
    }
  }
}
</script>

<template>
  <div
    ref="container"
    class="relative overflow-hidden"
    data-food-item
    :class="{
      'bg-red-500': direction === 'left',
      'bg-blue-500': direction === 'right',
    }"
    @click="onEntryClick"
  >
    <div
      ref="target"
      class="relative z-10 px-4 py-2"
      :style="{
        background: selectedItems.has(props.entryId) ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.15)',
        transform: `translateX(${translateX}px)`,
        opacity,
        transition: isSwiping ? 'none' : 'transform 0.2s ease, opacity 0.2s ease',
        color: 'white',
      }"
    >
      <div class="flex items-center justify-between">
        <div class="flex-1">
          <div class="flex justify-between items-center">
            <div>
              <div class="text-left text-base leading-5 font-medium">
                <IconGroup01 v-if="entry.isGroup" class="mr-1 inline-block opacity-70" />
                <span>{{ nameParts.before }}</span>
                <span class="text-sm opacity-60">{{ nameParts.after }}</span>
              </div>
              <div class="text-left text-xs opacity-60">
                {{ kcalEaten.toFixed(0) }} kcal · {{ formatAmount(props.entry.amountEaten) }}g
              </div>
            </div>
            <div class="flex items-center gap-4 text-right">
              <div>
                <div class="text-xs font-bold tracking-wider uppercase opacity-60">Fiber</div>
                <div class="font-medium">{{ formatAmount(fiberEaten) }}</div>
              </div>
              <div>
                <div class="text-xs font-bold tracking-wider uppercase opacity-60">Prot</div>
                <div class="font-medium">{{ formatAmount(proteinEaten) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Swipe left: delete -->
    <div class="absolute inset-y-0 right-0 mr-4 flex items-center gap-2" v-if="isSwiping">
      <span
        class="text-sm font-light tracking-wide text-white uppercase transition-opacity"
        :class="{ 'opacity-100': direction === 'left', 'opacity-0': direction !== 'left' }"
      >Delete</span>
      <IconDelete02
        class="text-lg text-white transition-opacity"
        :class="{ 'opacity-100': direction === 'left', 'opacity-0': direction !== 'left' }"
      />
    </div>

    <!-- Swipe right: edit / ungroup -->
    <div class="absolute inset-y-0 left-0 ml-4 flex items-center gap-2" v-if="isSwiping">
      <template v-if="props.entry.isGroup">
        <IconLinkBackward
          class="text-lg text-white transition-opacity"
          :class="{ 'opacity-100': direction === 'right', 'opacity-0': direction !== 'right' }"
        />
        <span
          class="text-sm font-light tracking-wide text-white uppercase transition-opacity"
          :class="{ 'opacity-100': direction === 'right', 'opacity-0': direction !== 'right' }"
        >Ungroup</span>
      </template>
      <template v-else>
        <IconEdit02
          class="text-lg text-white transition-opacity"
          :class="{ 'opacity-100': direction === 'right', 'opacity-0': direction !== 'right' }"
        />
        <span
          class="text-sm font-light tracking-wide text-white uppercase transition-opacity"
          :class="{ 'opacity-100': direction === 'right', 'opacity-0': direction !== 'right' }"
        >Edit</span>
      </template>
    </div>
  </div>
</template>
