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
import { roundGrams } from '@/utils/math'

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

const eatenAmounts = computed(() => {
  return {
    protein: getAmountEaten('protein', props.entry),
    saturatedFats: getAmountEaten('saturatedFats', props.entry),
    sugars: getAmountEaten('sugars', props.entry),
    kcal: getAmountEaten('kcal', props.entry),
  }
})

const cost = computed(() => {
  if (props.entry.cost && props.entry.costAmount) {
    return (props.entry.amountEaten * props.entry.cost) / props.entry.costAmount
  }
  return null
})

const costPerProtein = computed(() => {
  if (!cost.value) return null
  const unit = (props.entry.proteinPer100g * props.entry.amountEaten) / 100
  return unit > 0 ? unit / cost.value : null
})

const costPerKcal = computed(() => {
  if (!cost.value) return null
  const unit = getAmountEaten('kcal', props.entry)
  return unit > 0 ? unit / cost.value : null
})

const nameParts = computed(() => {
  const name = props.entry.name
  const parenIndex = name.indexOf('(')
  if (parenIndex === -1) {
    return { before: name, after: '' }
  }
  return {
    before: name.substring(0, parenIndex),
    after: name.substring(parenIndex),
  }
})

const { selectedItems, todaysEntries, displayMode, toggleDisplayMode } =
  useFoodEntries()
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
        emit('deleteEntry')
      }, 200)
    } else if (
      distanceX.value < 0 &&
      containerWidth.value &&
      Math.abs(distanceX.value) / containerWidth.value >= 0.5
    ) {
      // Right action - edit or ungroup based on isGroup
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
        background: '#ecf3f6',
        transform: `translateX(${translateX}px)`,
        opacity,
        transition: isSwiping ? 'none' : 'transform 0.2s ease, opacity 0.2s ease',
      }"
      :class="{
        'bg-[#ccf8e2]!': selectedItems.has(props.entryId),
      }"
    >
      <div class="flex items-center justify-between">
        <div class="flex-1">
          <div class="flex justify-between text-lg font-medium">
            <div>
              <div>
                <div class="text-left text-xl leading-5">
                  <IconGroup01 v-if="entry.isGroup" class="mr-1 inline-block" />
                  <span>{{ nameParts.before }}</span>
                  <span class="text-sm text-muted">{{ nameParts.after }}</span>
                </div>
                <div class="text-left text-sm text-muted">
                  <span>
                    {{ eatenAmounts.kcal.toFixed(0) }}kcal ({{
                      formatAmount(props.entry.amountEaten)
                    }}g)
                  </span>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-3 text-right" @click.stop="toggleDisplayMode">
              <span v-if="displayMode === 'good'">
                <div>
                  <div class="text-sm leading-5 font-bold tracking-tight text-muted uppercase">
                    Fiber
                  </div>
                  <div class="leading-4">
                    {{
                      formatAmount(
                        ((props.entry.fiberPer100g ?? 0) * props.entry.amountEaten) / 100,
                      )
                    }}
                  </div>
                </div>
              </span>
              <span v-if="displayMode === 'good'">
                <div>
                  <div class="text-sm leading-5 font-bold tracking-tight text-muted uppercase">
                    Pro
                  </div>
                  <div class="leading-4">{{ formatAmount(eatenAmounts.protein) }}</div>
                </div>
              </span>
              <span v-if="displayMode === 'bad'">
                <div>
                  <div class="text-sm leading-5 font-bold tracking-tight text-muted uppercase">
                    SFat
                  </div>
                  <div class="leading-4">{{ formatAmount(eatenAmounts.saturatedFats) }}</div>
                </div>
              </span>
              <span v-if="displayMode === 'bad'">
                <div>
                  <div class="text-sm leading-5 font-bold tracking-tight text-muted uppercase">
                    Sug
                  </div>
                  <div class="leading-4">{{ formatAmount(eatenAmounts.sugars) }}</div>
                </div>
              </span>
              <span v-if="displayMode === 'bad'">
                <div>
                  <div class="text-sm leading-5 font-bold tracking-tight text-muted uppercase">
                    Salt
                  </div>
                  <div class="leading-4">
                    {{
                      formatAmount(((props.entry.saltPer100g ?? 0) * props.entry.amountEaten) / 100)
                    }}
                  </div>
                </div>
              </span>
              <span v-if="displayMode === 'cost'">
                <div>
                  <div class="text-sm leading-5 font-bold tracking-tight text-muted uppercase">
                    Cost
                  </div>
                  <div class="leading-4">{{ cost ? '€' + cost.toFixed(2) : '-' }}</div>
                </div>
              </span>
              <span v-if="displayMode === 'cost'" class="inline-block w-7">
                <div>
                  <div class="text-sm leading-5 font-bold tracking-tight text-muted uppercase">
                    P/€
                  </div>
                  <div v-if="cost" class="leading-4">
                    {{ costPerProtein?.toFixed(0) ?? '-' }}
                  </div>
                </div>
              </span>
              <span v-if="displayMode === 'cost'" class="inline-block w-7">
                <div>
                  <div class="text-sm leading-5 font-bold tracking-tight text-muted uppercase">
                    K/€
                  </div>
                  <div v-if="cost" class="leading-4">
                    {{ costPerKcal?.toFixed(0) ?? '-' }}
                  </div>
                </div>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="absolute inset-y-0 left-0 ml-4 flex items-center gap-2" v-if="isSwiping">
      <template v-if="props.entry.isGroup">
        <IconLinkBackward
          class="text-lg text-white transition-opacity"
          :class="{
            'opacity-100': direction === 'right',
            'opacity-0': direction !== 'right',
          }"
        />
        <span
          class="text-sm font-light tracking-wide text-white uppercase transition-opacity"
          :class="{
            'opacity-100': direction === 'right',
            'opacity-0': direction !== 'right',
          }"
        >
          Ungroup
        </span>
      </template>
      <template v-else>
        <IconEdit02
          class="text-lg text-white transition-opacity"
          :class="{
            'opacity-100': direction === 'right',
            'opacity-0': direction !== 'right',
          }"
        />
        <span
          class="text-sm font-light tracking-wide text-white uppercase transition-opacity"
          :class="{
            'opacity-100': direction === 'right',
            'opacity-0': direction !== 'right',
          }"
        >
          Edit
        </span>
      </template>
    </div>
    <div class="absolute inset-y-0 right-0 mr-4 flex items-center gap-2" v-if="isSwiping">
      <span
        class="text-sm font-light tracking-wide text-white uppercase transition-opacity"
        :class="{
          'opacity-100': direction === 'left',
          'opacity-0': direction !== 'left',
        }"
      >
        Delete
      </span>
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
