<script setup lang="ts">
import { ref, onMounted } from 'vue'
import FoodForm from './components/FoodForm.vue'
import FoodList from './components/FoodList.vue'
import Overview from './components/Overview.vue'
import { useFoodEntries } from './composables/useFoodEntries'
import { useDateNavigation } from './composables/useDateNavigation'
import { useSwipe } from '@vueuse/core'
import { useVisualViewport } from './composables/useVisualViewport'
import IconArrowLeft from '~icons/hugeicons/arrow-left-01'

const { todaysEntries } = useFoodEntries()
const { previousDay, nextDay } = useDateNavigation()
const { height } = useVisualViewport()

// 'overview' = big stats, 'entry' = food list + form
const appMode = ref<'overview' | 'entry'>('overview')
const appContainer = ref<HTMLElement | null>(null)
const foodFormRef = ref<InstanceType<typeof FoodForm> | null>(null)
const lastTapTime = ref(0)

function handleTap(event: MouseEvent) {
  const target = event.target as HTMLElement

  const isInteractive =
    target.closest('button') ||
    target.closest('input') ||
    target.closest('.food-form-container') ||
    target.closest('[data-food-item]') ||
    target.closest('[data-editable-goal]') ||
    target.closest('[clickable]')

  if (appMode.value === 'entry' && !isInteractive && foodFormRef.value) {
    foodFormRef.value.clearForm()
  }

  const now = Date.now()
  if (now - lastTapTime.value < 350 && !isInteractive) {
    appMode.value = appMode.value === 'overview' ? 'entry' : 'overview'
  }
  lastTapTime.value = now
}

onMounted(() => {
  if (appContainer.value) {
    useSwipe(appContainer.value, {
      threshold: 50,
      onSwipeEnd(e: TouchEvent, direction: any) {
        const target = e.target as HTMLElement
        if (target && target.closest('[data-food-item]')) return

        if (direction === 'left') {
          nextDay()
        } else if (direction === 'right') {
          previousDay()
        }
      },
    })
  }
})
</script>

<template>
  <div
    ref="appContainer"
    :style="{ height: `${height}px`, overflow: 'hidden', background: 'hsl(123, 39%, 40%)' }"
    class="flex flex-col"
    @click="handleTap"
  >
    <template v-if="appMode === 'overview'">
      <Overview class="flex-1" />
    </template>
    <template v-else>
      <div class="mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col">
        <button
          @click="appMode = 'overview'"
          class="flex w-full shrink-0 items-center px-4 py-4 transition-opacity active:opacity-50"
          style="color: rgba(255,255,255,0.7); background: transparent"
        >
          <IconArrowLeft class="h-6 w-6" />
        </button>
        <FoodList class="min-h-0 flex-1 overflow-auto" :todays-entries="todaysEntries" />
        <FoodForm ref="foodFormRef" class="shrink-0 p-4" />
      </div>
    </template>
  </div>
</template>
