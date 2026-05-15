<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'ghost' | 'outlined'
}>(), { variant: 'ghost' })
</script>

<template>
  <button
    :class="[
      variant === 'ghost' && 'p-2 text-gray-400 active:text-black',
      variant === 'outlined' && 'p-2 border border-gray-200 text-gray-500 active:bg-gray-100 transition-colors shrink-0',
    ]"
  >
    <slot />
  </button>
</template>
