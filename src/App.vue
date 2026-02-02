<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import DateNavigation from './components/DateNavigation.vue'
import FoodForm from './components/FoodForm.vue'
import FoodList from './components/FoodList.vue'
import { useDateNavigation } from './composables/useDateNavigation'
import { useFoodEntries } from './composables/useFoodEntries'
import DayStats from './components/DayStats.vue'

const { todaysEntries } = useFoodEntries()

onMounted(() => {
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
  <div class="flex h-screen flex-col">
    <div v-if="todaysEntries.length > 0">
      <DayStats />
    </div>
    <div class="mx-auto mt-1 flex max-w-md flex-1 flex-col pb-6">
      <div v-if="todaysEntries.length === 0" class="flex-1 py-16 text-center">
        <div class="text-lg text-gray-400 italic">No food entries</div>
      </div>
      <FoodList
        v-else
        class="flex-1"
        :todays-entries="todaysEntries"
      />
      <FoodForm class="px-6" />
    </div>
    <DateNavigation />
  </div>
</template>
