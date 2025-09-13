<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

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

const currentDateString = computed(() => {
  return currentDate.value.toISOString().split('T')[0]
})

const todaysEntries = computed(() => {
  return foodEntries.value.filter(entry => entry.date === currentDateString.value)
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
  if (!foodName.value || !proteinPer100g.value || !amountEaten.value) return
  
  const protein = (parseFloat(proteinPer100g.value) * parseFloat(amountEaten.value)) / 100
  
  const newEntry: FoodEntry = {
    id: Date.now().toString(),
    name: foodName.value,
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

function removeEntry(id: string) {
  foodEntries.value = foodEntries.value.filter(entry => entry.id !== id)
}

onMounted(() => {
  // Load from localStorage
  const saved = localStorage.getItem('nutr-entries')
  if (saved) {
    foodEntries.value = JSON.parse(saved)
  }
})

// Save to localStorage whenever entries change
function saveEntries() {
  localStorage.setItem('nutr-entries', JSON.stringify(foodEntries.value))
}

// Watch for changes and save
import { watch } from 'vue'
watch(foodEntries, saveEntries, { deep: true })
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-white via-rose-50 to-pink-50 flex items-center justify-center">
    <div class="w-full max-w-md mx-auto px-6 py-12">
      <!-- Date Navigation -->
      <div class="flex items-center justify-center gap-4 mb-12">
        <button 
          @click="previousDay" 
          class="w-12 h-12 bg-white/60 backdrop-blur-lg border border-white/40 rounded-2xl flex items-center justify-center text-gray-600 hover:bg-white/80 hover:text-gray-800 transition-all duration-300 shadow-lg shadow-black/5 hover:shadow-xl hover:shadow-black/10"
        >
          ‹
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
          ›
        </button>
      </div>

      <!-- Food Input Form -->
      <div class="bg-white/50 backdrop-blur-xl rounded-3xl p-8 mb-10 border border-white/30 shadow-2xl shadow-black/10">
        <input 
          v-model="foodName" 
          placeholder="Food name" 
          class="w-full px-5 py-4 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300/50 focus:border-transparent transition-all duration-300 mb-4 shadow-sm"
          @keyup.enter="addFood"
        />
        <div class="grid grid-cols-2 gap-4 mb-6">
          <input
            v-model="proteinPer100g" 
            type="number" 
            step="0.1"
            placeholder="Protein per 100g" 
            class="px-5 py-4 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300/50 focus:border-transparent transition-all duration-300 shadow-sm"
            @keyup.enter="addFood"
          />
          <input 
            v-model="amountEaten" 
            type="number" 
            step="1"
            placeholder="Amount (g)" 
            class="px-5 py-4 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300/50 focus:border-transparent transition-all duration-300 shadow-sm"
            @keyup.enter="addFood"
          />
        </div>
        <button 
          @click="addFood" 
          class="w-full py-4 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-2xl font-medium hover:from-rose-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-rose-300/50 focus:ring-offset-2 transform hover:scale-[1.02] transition-all duration-300 shadow-xl shadow-rose-500/30 hover:shadow-2xl hover:shadow-rose-500/40"
        >
          Add Food
        </button>
      </div>

      <!-- Daily Total -->
      <div v-if="todaysEntries.length > 0" class="text-center mb-10">
        <div class="inline-flex items-center px-8 py-4 bg-white/60 backdrop-blur-xl rounded-full border border-white/40 shadow-xl shadow-black/10">
          <span class="text-gray-600">Total protein:</span>
          <span class="ml-3 text-2xl font-bold text-gray-800">{{ totalProtein.toFixed(1) }}g</span>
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
              @click="removeEntry(entry.id)" 
              class="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-rose-500 hover:bg-rose-50/70 rounded-xl transition-all duration-300 opacity-0 group-hover:opacity-100 backdrop-blur-sm"
            >
              ×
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
