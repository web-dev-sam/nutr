<script setup lang="ts">
withDefaults(defineProps<{ tag?: string }>(), { tag: 'label' })
</script>

<template>
  <component :is="tag" class="block text-[0.8125rem] leading-none font-medium text-muted-foreground select-none">
    <slot />
  </component>
</template>
