<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import IconChevronLeft from '~icons/lucide/chevron-left'
import IconChevronRight from '~icons/lucide/chevron-right'
import IconX from '~icons/lucide/x'
import IconMilk from '~icons/lucide/milk'

interface FoodEntry {
  id: string
  name: string
  proteinPer100g: number
  amountEaten: number
  kcalPer100g?: number
  protein: number
  kcal?: number
  date: string
  isMilkMode?: boolean // Optional for backwards compatibility
}

const currentDate = ref(new Date())
const foodName = ref('')
const proteinPer100g = ref('')
const amountEaten = ref('')
const kcalPer100g = ref('')
const foodEntries = ref<FoodEntry[]>([])
const pendingDelete = ref<string | null>(null)

// Autocomplete state
const showSuggestions = ref(false)
const selectedSuggestionIndex = ref(-1)
const amountInputRef = ref<HTMLInputElement | null>(null)

// Milk mode state
const isMilkMode = ref(false)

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

const totalKcal = computed(() => {
  return todaysEntries.value.reduce((sum, entry) => sum + (entry.kcal || 0), 0)
})

// Food suggestions based on past entries
const foodSuggestions = computed(() => {
  if (!foodName.value.trim() || !showSuggestions.value) return []
  
  const query = foodName.value.toLowerCase().trim()
  
  // Get unique foods with their most common amount and mode
  const uniqueFoods = new Map<string, { name: string; proteinPer100g: number; commonAmount: number; isMilkMode: boolean; kcalPer100g?: number }>()
  foodEntries.value.forEach(entry => {
    const key = entry.name.toLowerCase()
    if (!uniqueFoods.has(key)) {
      // Find the most recent amount and mode for this food
      const allEntries = foodEntries.value
        .filter(e => e.name.toLowerCase() === key)
        .sort((a, b) => foodEntries.value.findIndex(e => e.id === b.id) - foodEntries.value.findIndex(e => e.id === a.id))
      
      const mostRecent = allEntries[0]
      uniqueFoods.set(key, { 
        name: entry.name, 
        proteinPer100g: entry.proteinPer100g,
        kcalPer100g: mostRecent.kcalPer100g,
        commonAmount: mostRecent.amountEaten,
        isMilkMode: mostRecent.isMilkMode || false // Default to false for backwards compatibility
      })
    }
  })
  
  const foods = Array.from(uniqueFoods.values())
  
  // Exact matches first
  const exactMatches = foods.filter(food => 
    food.name.toLowerCase().startsWith(query)
  )
  
  // Similar matches (contains query but doesn't start with it)
  const similarMatches = foods.filter(food => 
    food.name.toLowerCase().includes(query) && 
    !food.name.toLowerCase().startsWith(query)
  )
  
  return [...exactMatches, ...similarMatches].slice(0, 5) // Limit to 5 suggestions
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

// Format number to show decimal only when needed
function formatAmount(amount: number): string {
  return amount % 1 === 0 ? amount.toString() : amount.toFixed(1)
}

// Toggle milk mode
function toggleMilkMode() {
  isMilkMode.value = !isMilkMode.value
}

// Calculate math expressions safely
function evaluateExpression(expr: string): number {
  if (!expr) return 0
  
  // Remove spaces and check if it's just a number
  const cleaned = expr.replace(/\s/g, '')
  const numberMatch = cleaned.match(/^-?\d*\.?\d+$/)
  if (numberMatch) {
    return parseFloat(cleaned)
  }
  
  // Check if expression contains only allowed characters
  if (!/^[0-9+\-*/.() ]+$/.test(cleaned)) {
    return parseFloat(cleaned) // Fall back to parseFloat if invalid chars
  }
  
  try {
    // Use Function constructor for safe evaluation
    return new Function('return ' + cleaned)()
  } catch {
    return parseFloat(cleaned) // Fall back to parseFloat if evaluation fails
  }
}

function addFood() {
  if (!proteinPer100g.value || !amountEaten.value) return
  
  // Evaluate the amount eaten expression
  const evaluatedAmount = evaluateExpression(amountEaten.value.toString())
  if (isNaN(evaluatedAmount) || evaluatedAmount <= 0) return
  
  // Convert grams to ml for milk mode (milk density ≈ 1.03 g/ml)
  const finalAmount = isMilkMode.value ? evaluatedAmount / 1.03 : evaluatedAmount
  
  const protein = (parseFloat(proteinPer100g.value) * finalAmount) / 100
  const kcal = kcalPer100g.value ? (parseFloat(kcalPer100g.value) * finalAmount) / 100 : undefined
  
  const newEntry: FoodEntry = {
    id: Date.now().toString(),
    name: foodName.value || 'Unnamed',
    proteinPer100g: parseFloat(proteinPer100g.value),
    kcalPer100g: parseFloat(kcalPer100g.value) || undefined, // Store the kcal if provided
    amountEaten: evaluatedAmount, // Store the original input amount (grams)
    protein: Math.round(protein * 10) / 10,
    kcal: kcal ? Math.round(kcal * 10) / 10 : undefined,
    date: currentDateString.value,
    isMilkMode: isMilkMode.value
  }
  
  foodEntries.value.push(newEntry)
  
  // Reset form
  foodName.value = ''
  proteinPer100g.value = ''
  kcalPer100g.value = ''
  amountEaten.value = ''
  isMilkMode.value = false // Turn off milk mode after adding
  showSuggestions.value = false
  selectedSuggestionIndex.value = -1
}

// Autocomplete functions
function handleFoodNameInput() {
  showSuggestions.value = foodName.value.trim().length > 0
  selectedSuggestionIndex.value = -1
}

function handleFoodNameKeydown(event: KeyboardEvent) {
  if (!showSuggestions.value || foodSuggestions.value.length === 0) return
  
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      selectedSuggestionIndex.value = Math.min(
        selectedSuggestionIndex.value + 1,
        foodSuggestions.value.length - 1
      )
      break
    case 'ArrowUp':
      event.preventDefault()
      selectedSuggestionIndex.value = Math.max(selectedSuggestionIndex.value - 1, -1)
      break
    case 'Enter':
      if (selectedSuggestionIndex.value >= 0) {
        event.preventDefault()
        selectSuggestion(foodSuggestions.value[selectedSuggestionIndex.value])
      }
      break
    case 'Escape':
      showSuggestions.value = false
      selectedSuggestionIndex.value = -1
      break
  }
}

function selectSuggestion(suggestion: { name: string; proteinPer100g: number; commonAmount: number; isMilkMode: boolean; kcalPer100g?: number }) {
  foodName.value = suggestion.name
  proteinPer100g.value = suggestion.proteinPer100g.toString()
  kcalPer100g.value = suggestion.kcalPer100g?.toString() || ''
  amountEaten.value = suggestion.commonAmount.toString()
  isMilkMode.value = suggestion.isMilkMode // Auto-select the mode
  showSuggestions.value = false
  selectedSuggestionIndex.value = -1
  
  // Focus on amount input and select all text for easy replacement
  setTimeout(() => {
    amountInputRef.value?.focus()
    amountInputRef.value?.select()
  }, 50)
}

function hideSuggestions() {
  // Longer delay for mobile touch events
  setTimeout(() => {
    showSuggestions.value = false
    selectedSuggestionIndex.value = -1
  }, 300)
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
    // Let browser show native install banner
    deferredPrompt = e
    
    // For debugging - show that install is available
    console.log('Install prompt captured - browser will show install banner')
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
      <div class="bg-white/50 backdrop-blur-xl rounded-3xl p-8 mb-8 md:mb-4 border border-white/30 shadow-2xl shadow-black/10 relative">
        <!-- Food Name Input with Autocomplete -->
        <div class="relative">
          <input 
            v-model="foodName" 
            placeholder="Title" 
            class="w-full px-4 md:px-5 md:py-4 py-2 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300/50 focus:border-transparent transition-all duration-300 md:mb-4 mb-2 shadow-sm"
            @input="handleFoodNameInput"
            @keydown="handleFoodNameKeydown"
            @blur="hideSuggestions"
            @keyup.enter="addFood"
          />
          
          <!-- Autocomplete Dropdown -->
          <div 
            v-if="showSuggestions && foodSuggestions.length > 0"
            class="absolute top-full left-0 right-0 mt-2 bg-white/90 backdrop-blur-xl border border-white/40 rounded-2xl shadow-2xl shadow-black/20 overflow-hidden z-50"
          >
            <div
              v-for="(suggestion, index) in foodSuggestions"
              :key="suggestion.name"
              class="px-4 py-3 cursor-pointer transition-all duration-200 flex justify-between items-center"
              :class="[
                index === selectedSuggestionIndex 
                  ? 'bg-rose-500/20 text-gray-800' 
                  : 'hover:bg-white/60 text-gray-700'
              ]"
              @touchstart.prevent="selectSuggestion(suggestion)"
              @mousedown.prevent="selectSuggestion(suggestion)"
            >
              <span class="font-medium">{{ suggestion.name }}</span>
              <span class="text-sm text-gray-500">{{ suggestion.proteinPer100g }}g</span>
            </div>
          </div>
        </div>
        
        <div class="grid grid-cols-3 gap-2 md:mb-6 mb-2">
          <!-- Protein Input with Floating Label -->
          <div class="relative">
            <input
              v-model.number="proteinPer100g"
              inputmode="decimal"
              :placeholder="isMilkMode ? '3.4g' : '12.6g'" 
              class="w-full px-4 md:px-5 pt-5 pb-1 md:pt-6 md:pb-2 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300/50 focus:border-transparent transition-all duration-300 shadow-sm peer"
              @keyup.enter="addFood"
            />
            <label class="absolute left-4 md:left-5 top-2 text-xs text-gray-500 pointer-events-none">
              {{ isMilkMode ? 'Pr/100ml' : 'Pr/100g' }}
            </label>
          </div>

          <!-- Calories -->
          <div class="relative">
            <input
              ref="amountInputRef"
              v-model="kcalPer100g"
              inputmode="decimal"
              placeholder="700kcal"
              class="w-full px-4 md:px-5 pt-5 pb-1 md:pt-6 md:pb-2 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300/50 focus:border-transparent transition-all duration-300 shadow-sm peer"
              @keyup.enter="addFood"
            />
            <label class="absolute left-4 md:left-5 top-2 text-xs text-gray-500 pointer-events-none">
              {{ isMilkMode ? 'kcal/100ml' : 'kcal/100g' }}
            </label>
          </div>

          <!-- Amount Input with Floating Label -->
          <div class="relative">
            <input
              ref="amountInputRef"
              v-model="amountEaten"
              inputmode="decimal"
              placeholder="250g" 
              class="w-full px-4 md:px-5 pt-5 pb-1 md:pt-6 md:pb-2 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300/50 focus:border-transparent transition-all duration-300 shadow-sm peer"
              @keyup.enter="addFood"
            />
            <label class="absolute left-4 md:left-5 top-2 text-xs text-gray-500 pointer-events-none">
              Total (g)
            </label>
          </div>
        </div>

        <!-- Button Row -->
        <div class="flex gap-2 items-center">
          <!-- Milk Mode Toggle -->
          <button
            @click="toggleMilkMode"
            :class="[
              'w-12 h-12 flex items-center justify-center rounded-2xl border transition-all duration-300 backdrop-blur-sm shadow-sm cursor-pointer focus:outline-none',
              isMilkMode 
                ? 'bg-rose-500/20 border-rose-300/50 text-rose-600' 
                : 'bg-white/70 border-white/50 text-gray-400 hover:text-gray-600 hover:bg-white/80'
            ]"
            type="button"
          >
            <IconMilk class="w-5 h-5" />
          </button>
          
          <!-- Add Food Button -->
          <button 
            @click="addFood" 
            class="flex-1 md:py-4 py-2 cursor-pointer bg-[#FB2C7A] text-white rounded-2xl font-medium focus:outline-none transform hover:scale-[1.02] transition-all duration-300 shadow-xl shadow-rose-500/30 hover:shadow-2xl hover:shadow-rose-500/40"
          >
            Add Food
          </button>
        </div>
      </div>

      <!-- Daily Total -->
      <div v-if="todaysEntries.length > 0" class="text-center mb-8 md:mb-4">
        <div class="inline-flex items-center px-8 py-4 gap-4 bg-white/60 backdrop-blur-xl rounded-full border border-white/40 shadow-xl shadow-black/10">
          <span class="text-gray-600">Total protein</span>
          <span class="text-2xl font-bold text-gray-800">{{ totalProtein.toFixed(1) }}g</span>
          <span v-if="totalKcal > 0" class="text-sm text-gray-400">{{ totalKcal.toFixed(0) }}kcal</span>
        </div>
      </div>

      <!-- Food List -->
      <div class="space-y-4">
        <div 
          v-for="entry in todaysEntries"
          :key="entry.id"
          class="bg-white/50 backdrop-blur-xl rounded-3xl px-6 py-3 border border-white/30 shadow-xl shadow-black/8 hover:shadow-2xl hover:shadow-black/12 hover:bg-white/60 transition-all duration-300 group"
        >
          <div class="flex items-center justify-between">
            <div class="flex-1">
              <div class="flex justify-between font-medium text-gray-800 text-lg">
                <div>
                  <span class="inline-block w-10">
                    <ruby class="text-gray-400">
                      <rb class="text-sm">{{ formatAmount(entry.amountEaten) }}g</rb>
                      <rt>Total</rt>
                    </ruby>
                  </span>
                  {{ entry.name }}
                </div>
                <div>
                  <span v-if="entry.kcal" class="text-gray-400 ml-3">
                    <ruby>
                      <rb class="text-sm">{{ Math.round(entry.kcal) || 0 }}</rb>
                      <rt>kcal</rt>
                    </ruby>
                  </span>
                  <span class="text-gray-400 mx-3">
                    <ruby>
                      <rb class="text-sm">{{ entry.protein }}</rb>
                      <rt>Protein</rt>
                    </ruby>
                  </span>
                </div>
              </div>
            </div>
            <button 
              @click="handleDeleteClick(entry.id, $event)" 
              :class="[
                'w-8 h-8 flex items-center justify-center rounded-xl transition-all duration-300 opacity-100 md:opacity-0 md:group-hover:opacity-100',
                pendingDelete === entry.id 
                  ? 'text-red-500 scale-110' 
                  : 'text-gray-400 hover:text-rose-500'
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
