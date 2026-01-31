<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import DateNavigation from './components/DateNavigation.vue'
import FoodForm from './components/FoodForm.vue'
import FoodList from './components/FoodList.vue'
import { useDateNavigation } from './composables/useDateNavigation'
import { useFoodEntries } from './composables/useFoodEntries'

const {
  todaysEntries,
  totalProtein,
  totalKcal,
  deleteEntry
} = useFoodEntries()

// Swipe navigation
const { previousDay, nextDay } = useDateNavigation()
let touchStartX = 0
let touchStartY = 0
let touchEndX = 0
let touchEndY = 0

function handleTouchStart(e: TouchEvent) {
  if (!e.changedTouches[0]) return
  touchStartX = e.changedTouches[0].screenX
  touchStartY = e.changedTouches[0].screenY
}

function handleTouchEnd(e: TouchEvent) {
  if (!e.changedTouches[0]) return
  touchEndX = e.changedTouches[0].screenX
  touchEndY = e.changedTouches[0].screenY
  handleSwipe()
}

function handleSwipe() {
  const deltaX = touchStartX - touchEndX
  const deltaY = touchStartY - touchEndY
  const minSwipeDistance = 50

  if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
    if (deltaX > 0) {
      nextDay()
    } else {
      previousDay()
    }
  }
}

const pendingDelete = ref<string | null>(null)

function handleDeleteClick(id: string, event: Event) {
  event.stopPropagation()
  if (pendingDelete.value === id) {
    // Second click - actually delete
    deleteEntry(id)
    pendingDelete.value = null
  } else {
    // First click - show confirmation
    pendingDelete.value = id
  }
}

// Global click handler to reset pending delete
function handleGlobalClick() {
  pendingDelete.value = null
}

onMounted(() => {
  // Add global click listener
  document.addEventListener('click', handleGlobalClick)

  // Add touch event listeners for swipe navigation
  document.addEventListener('touchstart', handleTouchStart, { passive: true })
  document.addEventListener('touchend', handleTouchEnd, { passive: true })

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

onUnmounted(() => {
  document.removeEventListener('click', handleGlobalClick)
  document.removeEventListener('touchstart', handleTouchStart)
  document.removeEventListener('touchend', handleTouchEnd)
})
</script>

<template>
  <div class="flex flex-col h-screen max-w-md mx-auto px-6 py-12 xl:mt-32 lg:mt-16 md:mt-8 mt-4">


    <!-- Daily Total -->
    <div v-if="todaysEntries.length > 0" class="text-center mb-8 md:mb-4">
      <div class="inline-flex items-center px-8 py-4 gap-4 bg-white/60 backdrop-blur-xl rounded-full border border-white/40 shadow-xl shadow-black/10">
        <span class="text-gray-600">Total protein</span>
        <span class="text-2xl font-bold text-gray-800">{{ totalProtein.toFixed(1) }}g</span>
        <span v-if="totalKcal > 0" class="text-sm text-gray-400">{{ totalKcal.toFixed(0) }}kcal</span>
      </div>
    </div>

    <!-- Food List -->
    <FoodList
      class="flex-1"
      :todays-entries="todaysEntries"
      :pending-delete="pendingDelete"
      @handle-delete-click="handleDeleteClick"
    />

    <!-- Empty State -->
    <div v-if="todaysEntries.length === 0" class="flex-1 text-center py-16">
      <div class="text-gray-400 italic text-lg">
        No food entries
      </div>
    </div>
    <FoodForm />
    <DateNavigation />
  </div>
</template>

<style scoped>
/* All styling now handled by Tailwind CSS */
</style>
