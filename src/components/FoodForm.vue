<script setup lang="ts">
import { computed, ref } from "vue";
import IconMilk from "~icons/lucide/milk";
import { useDateNavigation } from "@/composables/useDateNavigation";
import { createFoodEntry } from "@/utils/food";
import { useFoodEntries } from "@/composables/useFoodEntries";
import type { FoodSuggestion } from "@/types";

const { foodEntries, addEntry } = useFoodEntries();
const { currentDateString } = useDateNavigation();

const foodName = ref("");
const proteinPer100g = ref("");
const amountEaten = ref("");
const kcalPer100g = ref("");
const isMilkMode = ref(false);
const amountInputRef = ref<HTMLInputElement | null>(null);
const showSuggestions = ref(false);
const selectedSuggestionIndex = ref(-1);

const foodSuggestions = computed<FoodSuggestion[]>(() => {
  if (!foodName.value.trim() || !showSuggestions.value) return [];

  const query = foodName.value.toLowerCase().trim();

  // Get unique foods with their most common amount and mode
  const uniqueFoods = new Map<string, FoodSuggestion>();
  foodEntries.value.forEach((entry) => {
    const key = entry.name.toLowerCase();
    if (!uniqueFoods.has(key)) {
      // Find the most recent amount and mode for this food
      const allEntries = foodEntries.value
        .filter((e) => e.name.toLowerCase() === key)
        .sort(
          (a, b) =>
            foodEntries.value.findIndex((e) => e.id === b.id) -
            foodEntries.value.findIndex((e) => e.id === a.id),
        );

      const mostRecent = allEntries[0];
      if (mostRecent) {
        uniqueFoods.set(key, {
          name: entry.name,
          proteinPer100g: entry.proteinPer100g,
          kcalPer100g: mostRecent.kcalPer100g,
          amount: mostRecent.amountEaten,
          isMilkMode: mostRecent.isMilkMode || false,
        });
      }
    }
  });

  const foods = Array.from(uniqueFoods.values());

  const exactMatches = foods.filter((food) =>
    food.name.toLowerCase().startsWith(query),
  );
  const similarMatches = foods.filter(
    (food) =>
      food.name.toLowerCase().includes(query) &&
      !food.name.toLowerCase().startsWith(query),
  );
  return [...exactMatches, ...similarMatches].slice(0, 5);
});


function toggleMilkMode() {
  isMilkMode.value = !isMilkMode.value;
}

function resetForm() {
  foodName.value = "";
  proteinPer100g.value = "";
  kcalPer100g.value = "";
  amountEaten.value = "";
  isMilkMode.value = false; // Turn off milk mode after adding
  showSuggestions.value = false;
  selectedSuggestionIndex.value = -1;
}

// Autocomplete functions
function handleFoodNameInput() {
  showSuggestions.value = foodName.value.trim().length > 0;
  selectedSuggestionIndex.value = -1;
}

function handleFoodNameKeydown(event: KeyboardEvent) {
  if (!showSuggestions.value || foodSuggestions.value.length === 0) return;

  switch (event.key) {
    case "ArrowDown":
      event.preventDefault();
      selectedSuggestionIndex.value = Math.min(
        selectedSuggestionIndex.value + 1,
        foodSuggestions.value.length - 1,
      );
      break;
    case "ArrowUp":
      event.preventDefault();
      selectedSuggestionIndex.value = Math.max(
        selectedSuggestionIndex.value - 1,
        -1,
      );
      break;
    case "Enter":
      if (selectedSuggestionIndex.value >= 0) {
        event.preventDefault();
        const suggestion = foodSuggestions.value[selectedSuggestionIndex.value];
        if (suggestion) {
          selectSuggestion(suggestion);
        }
      }
      break;
    case "Escape":
      showSuggestions.value = false;
      selectedSuggestionIndex.value = -1;
      break;
  }
}

function hideSuggestions() {
  setTimeout(() => {
    showSuggestions.value = false;
    selectedSuggestionIndex.value = -1;
  }, 300);
}

function selectSuggestion(suggestion: FoodSuggestion) {
  foodName.value = suggestion.name;
  proteinPer100g.value = suggestion.proteinPer100g.toString();
  kcalPer100g.value = suggestion.kcalPer100g?.toString() || "";
  amountEaten.value = suggestion.amount.toString();
  isMilkMode.value = suggestion.isMilkMode; // Auto-select the mode
  showSuggestions.value = false;
  selectedSuggestionIndex.value = -1;
}

function addFood() {
  const entry = createFoodEntry(
    foodName.value,
    proteinPer100g.value,
    amountEaten.value,
    kcalPer100g.value,
    isMilkMode.value,
    currentDateString.value,
  );

  if (entry) {
    addEntry(entry);
    resetForm();
  }
}

function handleSelectSuggestion(suggestion: FoodSuggestion) {
  selectSuggestion(suggestion);
  setTimeout(() => {
    amountInputRef.value?.focus();
    amountInputRef.value?.select();
  }, 50);
}
</script>

<template>
  <div
    class="bg-white/50 backdrop-blur-xl rounded-3xl p-8 mb-8 md:mb-4 border border-white/30 shadow-2xl shadow-black/10 relative"
  >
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
              : 'hover:bg-white/60 text-gray-700',
          ]"
          @touchstart.prevent="handleSelectSuggestion(suggestion)"
          @mousedown.prevent="handleSelectSuggestion(suggestion)"
        >
          <span class="font-medium">{{ suggestion.name }}</span>
          <span class="text-sm text-gray-500"
            >{{ suggestion.proteinPer100g }}g</span
          >
        </div>
      </div>
    </div>

    <div class="grid grid-cols-3 gap-2 md:mb-6 mb-2">
      <!-- Protein Input with Floating Label -->
      <div class="relative">
        <input
          v-model="proteinPer100g"
          inputmode="decimal"
          :placeholder="isMilkMode ? '3.4g' : '12.6g'"
          class="w-full px-4 md:px-5 pt-5 pb-1 md:pt-6 md:pb-2 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300/50 focus:border-transparent transition-all duration-300 shadow-sm peer"
          @keyup.enter="addFood"
        />
        <label
          class="absolute left-4 md:left-5 top-2 text-xs text-gray-500 pointer-events-none"
        >
          {{ isMilkMode ? "Pr/100ml" : "Pr/100g" }}
        </label>
      </div>

      <!-- Calories -->
      <div class="relative">
        <input
          v-model="kcalPer100g"
          inputmode="decimal"
          placeholder="700kcal"
          class="w-full px-4 md:px-5 pt-5 pb-1 md:pt-6 md:pb-2 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300/50 focus:border-transparent transition-all duration-300 shadow-sm peer"
          @keyup.enter="addFood"
        />
        <label
          class="absolute left-4 md:left-5 top-2 text-xs text-gray-500 pointer-events-none"
        >
          {{ isMilkMode ? "kcal/100ml" : "kcal/100g" }}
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
        <label
          class="absolute left-4 md:left-5 top-2 text-xs text-gray-500 pointer-events-none"
        >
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
            : 'bg-white/70 border-white/50 text-gray-400 hover:text-gray-600 hover:bg-white/80',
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
</template>
