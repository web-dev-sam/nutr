<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'ghost' | 'outlined'
  size?: 'sm' | 'md'
}>(), { variant: 'ghost', size: 'md' })
</script>

<template>
  <button
    class="inline-flex shrink-0 items-center justify-center rounded-md transition-colors duration-100 outline-none focus-visible:ring-2 focus-visible:ring-ring"
    :class="[
      size === 'sm' ? 'size-7' : 'size-9',
      variant === 'ghost' && 'text-muted-foreground hover:bg-muted hover:text-foreground active:bg-muted',
      variant === 'outlined' && 'bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]',
    ]"
  >
    <slot />
  </button>
</template>
