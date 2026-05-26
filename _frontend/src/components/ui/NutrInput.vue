<script setup lang="ts">
defineProps<{
  modelValue: string
  label: string
  readonly?: boolean
}>()

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <div>
    <label class="text-[10px] text-gray-400 block mb-1.5">{{ label }}</label>
    <input
      :value="modelValue"
      type="number"
      inputmode="decimal"
      placeholder="0"
      :readonly="readonly"
      class="w-full border-b border-gray-300 pb-1 text-sm outline-none bg-transparent text-center transition-colors"
      :class="readonly ? 'opacity-50 pointer-events-none' : 'focus:border-black'"
      @focus="($event.target as HTMLInputElement).select()"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
  </div>
</template>
