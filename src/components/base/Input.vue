<template>
  <div class="relative">
    <input
      v-model="model"
      class="w-full px-2.5 text-center text-gray-800 placeholder-muted/64 transition-all duration-300 placeholder:font-light focus:border-transparent focus:ring-2 focus:ring-[#4962fd]/40 focus:outline-none"
      :class="{
        'pt-5 pb-1': !!label,
        'py-2': !label,
      }"
      autocomplete="off"
      :name="id"
      v-bind="attrs"
    />
    <slot name="label">
      <label
        v-if="label"
        :for="id"
        class="pointer-events-none absolute top-0.5 left-0 w-full text-center text-sm font-medium text-muted"
      >
        {{ label }}
      </label>
    </slot>
  </div>
  <div class="relative">
    <div
      v-if="foodSuggestions && foodSuggestions.length > 0"
      class="absolute top-full right-0 left-0 z-50 overflow-hidden bg-white text-gray-800 shadow-2xl shadow-black/20"
    >
      <div
        v-for="(suggestion, index) in foodSuggestions"
        :key="index"
        class="flex cursor-pointer items-center justify-between px-4 py-3 transition-all duration-200"
        @touchstart.prevent="emit('select-suggestion', suggestion)"
        @mousedown.prevent="emit('select-suggestion', suggestion)"
      >
        <slot name="suggestion-content" :suggestion="suggestion"></slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts" generic="T">
import { useAttrs } from 'vue'

const attrs = useAttrs()

const model = defineModel<string>()
const props = defineProps<{
  id: string
  label?: string
  foodSuggestions?: T[]
}>()
const emit = defineEmits<{
  (e: 'select-suggestion', suggestion: T): void
}>()
</script>
