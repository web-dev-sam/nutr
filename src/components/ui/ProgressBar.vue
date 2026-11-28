<script setup lang="ts">
withDefaults(defineProps<{
  pct: number
  color?: string
}>(), { color: 'bg-primary' })
</script>

<template>
  <div class="h-1.5 w-full overflow-hidden rounded-full bg-muted">
    <div
      class="h-full rounded-full transition-all duration-500"
      :class="color"
      :style="{ width: pct + '%' }"
    />
  </div>
</template>
