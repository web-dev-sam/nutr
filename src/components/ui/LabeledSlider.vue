<script setup lang="ts">
import FormLabel from './FormLabel.vue'

withDefaults(defineProps<{
  modelValue: number
  label: string
  valueLabel: string
  minLabel: string
  maxLabel: string
  min?: number
  max?: number
  step?: number
}>(), { min: 0, max: 1, step: 0.01 })

const emit = defineEmits<{ 'update:modelValue': [value: number] }>()
</script>

<template>
  <div class="mb-6">
    <div class="flex items-center justify-between mb-3">
      <FormLabel tag="span">{{ label }}</FormLabel>
      <span class="text-sm font-medium">{{ valueLabel }}</span>
    </div>
    <input
      type="range"
      :value="modelValue"
      :min="min"
      :max="max"
      :step="step"
      @input="emit('update:modelValue', parseFloat(($event.target as HTMLInputElement).value))"
    />
    <div class="flex justify-between mt-2">
      <span class="text-xs text-muted-foreground">{{ minLabel }}</span>
      <span class="text-xs text-muted-foreground">{{ maxLabel }}</span>
    </div>
  </div>
</template>
