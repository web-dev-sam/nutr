<script setup lang="ts">
import { inputClass } from './classes'

defineProps<{
  modelValue: string
  label: string
  readonly?: boolean
}>()

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label class="text-xs text-muted-foreground">{{ label }}</label>
    <input
      :value="modelValue"
      type="number"
      inputmode="decimal"
      placeholder="0"
      :readonly="readonly"
      :class="[inputClass, 'w-full text-center']"
      @focus="($event.target as HTMLInputElement).select()"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
  </div>
</template>
