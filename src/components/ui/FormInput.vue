<script setup lang="ts">
import { ref } from 'vue'

const props = withDefaults(defineProps<{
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
    class="outline-none bg-transparent transition-colors"
    :class="[
      variant === 'default' && 'border-b-2 pb-1.5 text-lg placeholder-gray-300',
      variant === 'default' && !props.readonly && 'border-gray-200 focus:border-black',
      variant === 'default' && props.readonly && 'border-gray-200 text-gray-400 pointer-events-none',
      variant === 'field' && 'border-b-2 border-black pb-1 text-xl font-bold',
    ]"
    @focus="($event.target as HTMLInputElement).select()"
    @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
  />
</template>
