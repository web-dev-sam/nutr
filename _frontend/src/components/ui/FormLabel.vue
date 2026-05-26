<script setup lang="ts">
withDefaults(defineProps<{ tag?: string }>(), { tag: 'label' })
</script>

<template>
  <component :is="tag" class="block text-[10px] font-semibold uppercase tracking-widest text-gray-400">
    <slot />
  </component>
</template>
