<script setup lang="ts">
withDefaults(defineProps<{
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
}>(), { size: 'lg' })
</script>

<template>
  <button
    class="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground font-medium whitespace-nowrap transition-colors duration-100 outline-none hover:bg-[color-mix(in_oklch,var(--primary),black_8%)] active:bg-[color-mix(in_oklch,var(--primary),black_12%)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50"
    :class="[
      size === 'sm' && 'h-8 px-3 text-[0.8125rem]',
      size === 'md' && 'w-full h-10 text-sm',
      size === 'lg' && 'w-full h-11 text-sm',
    ]"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>
