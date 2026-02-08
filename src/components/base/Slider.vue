<template>
  <div class="relative">
    <div v-if="leftLabel || rightLabel" class="flex justify-between mb-2 uppercase">
      <span v-if="leftLabel" class="text-sm font-medium text-gray-600">{{ leftLabel }}</span>
      <span v-if="rightLabel" class="text-sm font-medium text-gray-600">{{ rightLabel }}</span>
    </div>
    <div class="flex items-center gap-2">
      <slot name="left-icon"></slot>
      <input
        type="range"
        :min="min"
        :max="max"
        :step="step"
        v-model="internalValue"
        class="flex-1"
        @input="emit('update:modelValue', parseFloat(($event.target as HTMLInputElement).value))"
      />
      <slot name="right-icon"></slot>
    </div>
    <div v-if="showValue" class="text-center text-sm mt-1">{{ modelValue }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const modelValue = defineModel<number>({ required: true })

const props = defineProps<{
  min: number
  max: number
  step?: number
  leftLabel?: string
  rightLabel?: string
  showValue?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
}>()

// For internal binding
const internalValue = computed({
  get: () => modelValue.value,
  set: (val) => emit('update:modelValue', val)
})
</script>