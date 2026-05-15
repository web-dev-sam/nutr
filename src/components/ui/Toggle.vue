<script setup lang="ts">
defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()
</script>

<template>
  <button
    class="w-12 h-6 rounded-full transition-colors relative"
    :class="modelValue ? 'bg-black' : 'bg-gray-200'"
    @click="emit('update:modelValue', !modelValue)"
  >
    <div
      class="absolute top-1 w-4 h-4 bg-white rounded-full transition-all"
      :class="modelValue ? 'left-7' : 'left-1'"
    />
  </button>
</template>
