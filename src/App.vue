<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import FoodForm from './components/FoodForm.vue'
import FoodList from './components/FoodList.vue'
import { useFoodEntries } from './composables/useFoodEntries'
import DayStats from './components/DayStats.vue'
import { useDateNavigation } from './composables/useDateNavigation'
import { useSwipe } from '@vueuse/core'
import { useVisualViewport } from './composables/useVisualViewport'

const { todaysEntries } = useFoodEntries()
const { previousDay, nextDay, goToToday } = useDateNavigation()
const { height } = useVisualViewport()

const appContainer = ref<HTMLElement | null>(null)
const foodFormRef = ref<InstanceType<typeof FoodForm> | null>(null)
const lastTapTime = ref(0)

// Handle double tap and clear form on outside click
function handleTap(event: MouseEvent) {
  const target = event.target as HTMLElement

  // Check if click is on an interactive element
  const isInteractive =
    target.closest('button') ||
    target.closest('input') ||
    target.closest('.food-form-container') ||
    target.closest('[data-food-item]') ||
    target.closest('[clickable]')

  // Clear form if clicking outside interactive elements
  if (!isInteractive && foodFormRef.value) {
    foodFormRef.value.clearForm()
  }

  // Handle double tap for today
  const now = Date.now()
  if (now - lastTapTime.value < 300) {
    goToToday()
  }
  lastTapTime.value = now
}

onMounted(() => {
  // Setup swipe gestures
  if (appContainer.value) {
    useSwipe(appContainer.value, {
      threshold: 50,
      onSwipeEnd(e: TouchEvent, direction: any) {
        // Ignore swipes that originate from food items
        const target = e.target as HTMLElement
        if (target && target.closest('[data-food-item]')) {
          return
        }

        if (direction === 'left') {
          nextDay()
        } else if (direction === 'right') {
          previousDay()
        }
      },
    })
  }

  // PWA Install prompt debugging
  let deferredPrompt: Event | null = null
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    console.log('🎉 PWA Install prompt available!')
    // Let browser show native install banner
    deferredPrompt = e
    console.log('Install prompt captured - browser will show install banner')
  })
  window.addEventListener('appinstalled', () => {
    console.log('🎉 PWA was installed successfully!')
    deferredPrompt = null
  })
})
</script>

<template>
  <div
    ref="appContainer"
    :style="{ height: `${height}px`, overflow: 'hidden' }"
    class="flex flex-col"
    @click="handleTap"
  >
    <DayStats class="shrink-0" />
    <div class="mx-auto mt-1 flex min-h-0 w-full max-w-md flex-1 flex-col">
      <FoodList class="min-h-0 flex-1 overflow-auto" :todays-entries="todaysEntries" />
      <FoodForm ref="foodFormRef" class="shrink-0 p-4" />
    </div>
  </div>
</template>
