<script setup lang="ts">
withDefaults(defineProps<{
  pct: number
  color?: string
}>(), { color: 'bg-black' })
</script>

<template>
  <div class="h-2.5 bg-gray-100 w-full overflow-hidden">
    <div
      class="h-full transition-all duration-500"
      :class="color"
      :style="{ width: pct + '%' }"
    />
  </div>
</template>
