<script setup lang="ts">
defineProps<{ message: string }>()
</script>

<template>
  <div role="alert" class="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
    {{ message }}<slot />
  </div>
</template>
