<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import IconChevronLeft from '~icons/lucide/chevron-left'
import IconChevronRight from '~icons/lucide/chevron-right'
import IconX from '~icons/lucide/x'

interface FoodEntry {
  id: string
  name: string
  proteinPer100g: number
  amountEaten: number
  protein: number
  date: string
}

const currentDate = ref(new Date())
const foodName = ref('')
const proteinPer100g = ref('')
const amountEaten = ref('')
const foodEntries = ref<FoodEntry[]>([])
const pendingDelete = ref<string | null>(null)

const currentDateString = computed(() => {
  return currentDate.value.toISOString().split('T')[0]
})

const todaysEntries = computed(() => {
  return foodEntries.value
    .filter(entry => entry.date === currentDateString.value)
    .sort((a, b) => b.protein - a.protein)
})

const totalProtein = computed(() => {
  return todaysEntries.value.reduce((sum, entry) => sum + entry.protein, 0)
})

const formatDate = computed(() => {
  const today = new Date()
  const selected = currentDate.value
  
  if (selected.toDateString() === today.toDateString()) {
    return 'Today'
  }
  
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  if (selected.toDateString() === yesterday.toDateString()) {
    return 'Yesterday'
  }
  
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)
  if (selected.toDateString() === tomorrow.toDateString()) {
    return 'Tomorrow'
  }
  
  return selected.toLocaleDateString('en-US', { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric' 
  })
})

function previousDay() {
  const newDate = new Date(currentDate.value)
  newDate.setDate(newDate.getDate() - 1)
  currentDate.value = newDate
}

function nextDay() {
  const newDate = new Date(currentDate.value)
  newDate.setDate(newDate.getDate() + 1)
  currentDate.value = newDate
}

function goToToday() {
  currentDate.value = new Date()
}

function addFood() {
  if (!proteinPer100g.value || !amountEaten.value) return
  
  const protein = (parseFloat(proteinPer100g.value) * parseFloat(amountEaten.value)) / 100
  
  const newEntry: FoodEntry = {
    id: Date.now().toString(),
    name: foodName.value || 'Unnamed',
    proteinPer100g: parseFloat(proteinPer100g.value),
    amountEaten: parseFloat(amountEaten.value),
    protein: Math.round(protein * 10) / 10,
    date: currentDateString.value
  }
  
  foodEntries.value.push(newEntry)
  
  // Reset form
  foodName.value = ''
  proteinPer100g.value = ''
  amountEaten.value = ''
}

function handleDeleteClick(id: string, event: Event) {
  event.stopPropagation()
  if (pendingDelete.value === id) {
    // Second click - actually delete
    foodEntries.value = foodEntries.value.filter(entry => entry.id !== id)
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
  // Load from localStorage
  const saved = localStorage.getItem('nutr-entries')
  if (saved) {
    foodEntries.value = JSON.parse(saved)
  }
  
  // Add global click listener
  document.addEventListener('click', handleGlobalClick)
  
  // PWA Install prompt debugging
  let deferredPrompt: any = null
  
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    console.log('🎉 PWA Install prompt available!')
    e.preventDefault()
    deferredPrompt = e
    
    // For debugging - show an alert that install is available
    console.log('Install prompt captured - you can now install the PWA')
    
    // Optionally trigger it after user interaction
    setTimeout(() => {
      if (deferredPrompt) {
        console.log('Triggering install prompt...')
        ;(deferredPrompt as any).prompt()
        ;(deferredPrompt as any).userChoice.then((choiceResult: any) => {
          console.log('User choice:', choiceResult.outcome)
          deferredPrompt = null
        })
      }
    }, 3000) // Wait 3 seconds then auto-trigger for testing
  })
  
  window.addEventListener('appinstalled', () => {
    console.log('🎉 PWA was installed successfully!')
    deferredPrompt = null
  })
})

// Cleanup on unmount
onUnmounted(() => {
  document.removeEventListener('click', handleGlobalClick)
})

// Save to localStorage whenever entries change
function saveEntries() {
  localStorage.setItem('nutr-entries', JSON.stringify(foodEntries.value))
}

// Watch for changes and save
watch(foodEntries, saveEntries, { deep: true })
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-white via-rose-50 to-pink-50 flex items-start justify-center">
    <div class="w-full max-w-md mx-auto px-6 py-12 xl:mt-32 lg:mt-16 md:mt-8 mt-4">
      <!-- Date Navigation -->
      <div class="flex items-center justify-center gap-4 mb-6 md:mb-12">
        <button 
          @click="previousDay" 
          class="w-12 h-12 bg-white/60 backdrop-blur-lg border border-white/40 rounded-2xl flex items-center justify-center text-gray-600 hover:bg-white/80 hover:text-gray-800 transition-all duration-300 shadow-lg shadow-black/5 hover:shadow-xl hover:shadow-black/10"
        >
          <IconChevronLeft class="w-5 h-5" />
        </button>
        <button 
          @click="goToToday" 
          class="px-8 py-3 text-lg font-medium text-gray-800 hover:bg-white/40 rounded-2xl transition-all duration-300 min-w-[160px] backdrop-blur-sm"
        >
          {{ formatDate }}
        </button>
        <button 
          @click="nextDay" 
          class="w-12 h-12 bg-white/60 backdrop-blur-lg border border-white/40 rounded-2xl flex items-center justify-center text-gray-600 hover:bg-white/80 hover:text-gray-800 transition-all duration-300 shadow-lg shadow-black/5 hover:shadow-xl hover:shadow-black/10"
        >
          <IconChevronRight class="w-5 h-5" />
        </button>
      </div>

      <!-- Food Input Form -->
      <div class="bg-white/50 backdrop-blur-xl rounded-3xl p-8 mb-8 md:mb-4 border border-white/30 shadow-2xl shadow-black/10">
        <input 
          v-model="foodName" 
          placeholder="Title" 
          class="w-full px-5 md:py-4 py-2 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300/50 focus:border-transparent transition-all duration-300 md:mb-4 mb-2 shadow-sm"
          @keyup.enter="addFood"
        />
        <div class="grid grid-cols-2 gap-4 md:mb-6 mb-2">
          <input
            v-model.number="proteinPer100g"
            step="0.1"
            placeholder="Has (100g)" 
            class="px-5 md:py-4 py-2 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300/50 focus:border-transparent transition-all duration-300 shadow-sm"
            @keyup.enter="addFood"
          />
          <input 
            v-model.number="amountEaten"
            step="1"
            placeholder="Eaten (g)" 
            class="px-5 md:py-4 py-2 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300/50 focus:border-transparent transition-all duration-300 shadow-sm"
            @keyup.enter="addFood"
          />
        </div>
        <button 
          @click="addFood" 
          class="w-full md:py-4 py-2 cursor-pointer bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-2xl font-medium hover:from-rose-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-rose-300/50 focus:ring-offset-2 transform hover:scale-[1.02] transition-all duration-300 shadow-xl shadow-rose-500/30 hover:shadow-2xl hover:shadow-rose-500/40"
        >
          Add Food
        </button>
      </div>

      <!-- Daily Total -->
      <div v-if="todaysEntries.length > 0" class="text-center mb-8 md:mb-4">
        <div class="inline-flex items-center px-8 py-4 gap-4 bg-white/60 backdrop-blur-xl rounded-full border border-white/40 shadow-xl shadow-black/10">
          <span class="text-gray-600">Total protein</span>
          <span class="text-2xl font-bold text-gray-800">{{ totalProtein.toFixed(1) }}g</span>
        </div>
      </div>

      <!-- Food List -->
      <div class="space-y-4">
        <div 
          v-for="entry in todaysEntries" 
          :key="entry.id" 
          class="bg-white/50 backdrop-blur-xl rounded-3xl p-6 border border-white/30 shadow-xl shadow-black/8 hover:shadow-2xl hover:shadow-black/12 hover:bg-white/60 transition-all duration-300 group"
        >
          <div class="flex items-center justify-between">
            <div class="flex-1">
              <div class="font-medium text-gray-800 mb-2 text-lg">{{ entry.name }}</div>
              <div class="text-sm text-gray-500">
                {{ entry.amountEaten }}g food = {{ entry.protein }}g protein
              </div>
            </div>
            <button 
              @click="handleDeleteClick(entry.id, $event)" 
              :class="[
                'w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-300 opacity-100 md:opacity-0 md:group-hover:opacity-100 backdrop-blur-sm',
                pendingDelete === entry.id 
                  ? 'text-red-500 bg-red-50/70 scale-110' 
                  : 'text-gray-400 hover:text-rose-500 hover:bg-rose-50/70'
              ]"
            >
              <IconX :class="[
                'transition-all duration-300',
                pendingDelete === entry.id ? 'w-6 h-6' : 'w-5 h-5'
              ]" />
            </button>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="todaysEntries.length === 0" class="text-center py-16">
        <div class="text-gray-400 italic text-lg">
          No food entries for {{ formatDate.toLowerCase() }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* All styling now handled by Tailwind CSS */
</style>
