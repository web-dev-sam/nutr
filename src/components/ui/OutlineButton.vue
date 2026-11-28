<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  variant?: 'default' | 'primary' | 'danger'
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'icon'
  disabled?: boolean
}>(), { variant: 'default', size: 'sm' })

const classes = computed(() => {
  const sizeClasses: Record<string, string> = {
    xs: 'h-7 gap-1 px-2 text-xs',
    sm: 'h-8 gap-1.5 px-2.5 text-[0.8125rem]',
    md: 'h-8 gap-1.5 px-3 text-[0.8125rem]',
    lg: 'h-11 gap-2 px-3 text-sm',
    icon: 'size-11',
  }
  const variantClasses: Record<string, string> = {
    default:
      'bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] active:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_8%)]',
    primary: 'bg-primary/10 text-primary hover:bg-primary/15 active:bg-primary/20',
    danger: 'bg-destructive/10 text-destructive hover:bg-destructive/15 active:bg-destructive/20',
  }
  return [sizeClasses[props.size], variantClasses[props.variant]]
})
</script>

<template>
  <button
    :disabled="disabled"
    class="inline-flex items-center justify-center rounded-md font-medium whitespace-nowrap transition-colors duration-100 outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
    :class="classes"
  >
    <slot />
  </button>
</template>
