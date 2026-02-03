<template>
  <div class="relative">
    <div
      v-if="foodSuggestions && foodSuggestions.length > 0"
      class="absolute bottom-full right-0 left-0 z-50 mb-2 overflow-hidden shadow-2xl shadow-black/20 bg-white"
    >
      <div
        v-for="(suggestion, index) in foodSuggestions"
        :key="index"
        class="flex cursor-pointer items-center justify-between px-4 py-2 transition-all duration-200"
        @touchstart.prevent="emit('select-suggestion', suggestion)"
        @mousedown.prevent="emit('select-suggestion', suggestion)"
      >
        <slot name="suggestion-content" :suggestion="suggestion"></slot>
      </div>
    </div>
    <label
      v-if="label"
      :for="id"
      class="pointer-events-none absolute left-1/2 top-1 -translate-x-1/2 font-medium text-sm uppercase tracking-wide transition-all duration-300"
      style="color: rgba(0, 0, 0, 0.5);"
    >
      {{ label }}
    </label>
    <input
      v-model="model"
      class="w-full px-2.5 text-center transition-all duration-300 placeholder:font-light focus:border-transparent focus:ring-2 focus:ring-primary/40 focus:outline-none"
      style="color: #333; background: transparent;"
      :class="{
        'pt-5 pb-1': !!label,
        'py-2': !label,
      }"
      autocomplete="off"
      :name="id"
      v-bind="attrs"
    />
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
  leftAligned?: boolean
}>()
const emit = defineEmits<{
  (e: 'select-suggestion', suggestion: T): void
}>()
</script>
