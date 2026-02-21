<template>
  <div class="relative">
    <div
      v-if="foodSuggestions && foodSuggestions.length > 0"
      class="absolute right-0 bottom-full left-0 z-50 mb-2 w-[calc(100vw-2rem)] overflow-hidden rounded-2xl bg-white shadow-2xl shadow-black/20"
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
      class="pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 text-xs font-medium tracking-wide text-nowrap uppercase transition-all duration-300"
      style="color: rgba(255, 255, 255, 0.55)"
    >
      {{ label }}
    </label>
    <input
      v-model="model"
      class="w-full px-2.5 text-center transition-all duration-300 placeholder:font-light focus:border-transparent focus:ring-2 focus:ring-white/30 focus:outline-none"
      style="color: white; background: rgba(0,0,0,0.15); border-radius: 0.5rem"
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
