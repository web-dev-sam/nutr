import { ref, computed } from 'vue'
import { useFoodEntries } from './useFoodEntries'

const { foodEntries } = useFoodEntries()

export function useFoodForm() {
  const foodName = ref('')
  const proteinPer100g = ref('')
  const amountEaten = ref('')
  const kcalPer100g = ref('')
  const isMilkMode = ref(false)
  const amountInputRef = ref<HTMLInputElement | null>(null)

  // Autocomplete state
  const showSuggestions = ref(false)
  const selectedSuggestionIndex = ref(-1)

  // Food suggestions based on past entries
  const foodSuggestions = computed(() => {
    if (!foodName.value.trim() || !showSuggestions.value) return []

    const query = foodName.value.toLowerCase().trim()

    // Get unique foods with their most common amount and mode
    const uniqueFoods = new Map<
      string,
      {
        name: string
        proteinPer100g: number
        commonAmount: number
        isMilkMode: boolean
        kcalPer100g?: number
      }
    >()
    foodEntries.value.forEach((entry) => {
      const key = entry.name.toLowerCase()
      if (!uniqueFoods.has(key)) {
        // Find the most recent amount and mode for this food
        const allEntries = foodEntries.value
          .filter((e) => e.name.toLowerCase() === key)
          .sort(
            (a, b) =>
              foodEntries.value.findIndex((e) => e.id === b.id) -
              foodEntries.value.findIndex((e) => e.id === a.id),
          )

        const mostRecent = allEntries[0]
        if (mostRecent) {
          uniqueFoods.set(key, {
            name: entry.name,
            proteinPer100g: entry.proteinPer100g,
            kcalPer100g: mostRecent.kcalPer100g,
            commonAmount: mostRecent.amountEaten,
            isMilkMode: mostRecent.isMilkMode || false, // Default to false for backwards compatibility
          })
        }
      }
    })

    const foods = Array.from(uniqueFoods.values())

    // Exact matches first
    const exactMatches = foods.filter((food) => food.name.toLowerCase().startsWith(query))

    // Similar matches (contains query but doesn't start with it)
    const similarMatches = foods.filter(
      (food) =>
        food.name.toLowerCase().includes(query) && !food.name.toLowerCase().startsWith(query),
    )

    return [...exactMatches, ...similarMatches].slice(0, 5) // Limit to 5 suggestions
  })

  // Toggle milk mode
  function toggleMilkMode() {
    isMilkMode.value = !isMilkMode.value
  }

  function resetForm() {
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
          foodSuggestions.value.length - 1,
        )
        break
      case 'ArrowUp':
        event.preventDefault()
        selectedSuggestionIndex.value = Math.max(selectedSuggestionIndex.value - 1, -1)
        break
      case 'Enter':
        if (selectedSuggestionIndex.value >= 0) {
          event.preventDefault()
          const suggestion = foodSuggestions.value[selectedSuggestionIndex.value]
          if (suggestion) {
            selectSuggestion(suggestion)
          }
        }
        break
      case 'Escape':
        showSuggestions.value = false
        selectedSuggestionIndex.value = -1
        break
    }
  }

  function hideSuggestions() {
    // Longer delay for mobile touch events
    setTimeout(() => {
      showSuggestions.value = false
      selectedSuggestionIndex.value = -1
    }, 300)
  }

  function selectSuggestion(suggestion: {
    name: string
    proteinPer100g: number
    commonAmount: number
    isMilkMode: boolean
    kcalPer100g?: number
  }) {
    foodName.value = suggestion.name
    proteinPer100g.value = suggestion.proteinPer100g.toString()
    kcalPer100g.value = suggestion.kcalPer100g?.toString() || ''
    amountEaten.value = suggestion.commonAmount.toString()
    isMilkMode.value = suggestion.isMilkMode // Auto-select the mode
    showSuggestions.value = false
    selectedSuggestionIndex.value = -1

    // Emit focus event instead of direct focus
    // The parent component will handle focusing the amount input
  }

  return {
    foodName,
    proteinPer100g,
    amountEaten,
    kcalPer100g,
    isMilkMode,
    amountInputRef,
    showSuggestions,
    selectedSuggestionIndex,
    foodSuggestions,
    toggleMilkMode,
    resetForm,
    handleFoodNameInput,
    handleFoodNameKeydown,
    selectSuggestion,
    hideSuggestions,
  }
}
