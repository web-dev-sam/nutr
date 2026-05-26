<script setup lang="ts">
withDefaults(defineProps<{
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
}>(), { size: 'lg' })
</script>

<template>
  <button
    class="flex items-center justify-center gap-2 bg-black text-white font-bold uppercase tracking-widest active:opacity-80 disabled:opacity-30 transition-opacity focus-visible:outline-none"
    :class="[
      size === 'sm' && 'px-3 py-2 text-xs',
      size === 'md' && 'w-full py-3 text-sm',
      size === 'lg' && 'w-full py-4 text-sm',
    ]"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>
