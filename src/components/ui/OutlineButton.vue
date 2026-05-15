<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  variant?: 'default' | 'primary' | 'danger'
  size?: 'xs' | 'sm' | 'md' | 'lg'
  disabled?: boolean
}>(), { variant: 'default', size: 'sm' })

const classes = computed(() => {
  const sizeClasses: Record<string, string> = {
    xs: 'gap-1.5 px-2 py-1.5 text-xs',
    sm: 'gap-1.5 px-3 py-1.5 text-xs',
    md: 'gap-1.5 px-3 py-2 text-xs',
    lg: 'gap-2 py-4 text-xs',
  }
  const isLg = props.size === 'lg'
  const variantClasses: Record<string, string> = {
    default: isLg
      ? 'border-2 border-gray-300 text-gray-500 active:bg-gray-100'
      : 'border border-gray-300 active:bg-gray-100 disabled:border-gray-200 disabled:text-gray-300 disabled:cursor-not-allowed',
    primary: isLg
      ? 'border border-black active:opacity-70'
      : 'border border-black active:bg-black active:text-white',
    danger: 'border border-red-200 text-red-500 active:bg-red-50',
  }
  return [sizeClasses[props.size], variantClasses[props.variant]]
})
</script>

<template>
  <button
    :disabled="disabled"
    class="flex items-center justify-center font-bold uppercase tracking-widest transition-colors focus-visible:outline-none"
    :class="classes"
  >
    <slot />
  </button>
</template>
