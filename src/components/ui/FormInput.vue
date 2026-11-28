<script setup lang="ts">
import { ref } from 'vue'
import { inputClass } from './classes'

withDefaults(defineProps<{
  modelValue?: string | number
  readonly?: boolean
  variant?: 'default' | 'field'
}>(), { variant: 'default' })

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const inputEl = ref<HTMLInputElement | null>(null)
defineExpose({ focus: () => inputEl.value?.focus() })
</script>

<template>
  <input
    ref="inputEl"
    :value="modelValue"
    :readonly="readonly"
    :class="[inputClass, variant === 'field' && 'font-medium']"
    @focus="($event.target as HTMLInputElement).select()"
    @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
  />
</template>
