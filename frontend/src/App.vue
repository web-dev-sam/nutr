<script setup lang="ts">
import { ref } from 'vue'

import { Button } from '#/button'
</script>

<template>
  <div class="container mx-auto flex h-dvh max-w-2xl flex-col bg-accent">
    <main class="flex-1"></main>
    <nav class="flex">
      <Button variant="" class="flex-1"> Log </Button>
      <Button class="flex-1"> Foods </Button>
      <Button class="flex-1"> Profile </Button>
    </nav>
  </div>
</template>
