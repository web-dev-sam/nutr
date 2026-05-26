<script setup lang="ts">
withDefaults(defineProps<{
  text: string
  variant?: 'amber' | 'gray'
}>(), { variant: 'gray' })
</script>

<template>
  <span
    class="text-[10px] font-bold uppercase tracking-widest border px-1 shrink-0"
    :class="[
      variant === 'amber' && 'text-amber-600 border-amber-300',
      variant === 'gray' && 'text-gray-400 border-gray-200',
    ]"
  >{{ text }}</span>
</template>
