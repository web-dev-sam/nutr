<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '~/button'
import TablerSquareRoundedPlus from '~icons/tabler/square-rounded-plus'
import TablerApple from '~icons/tabler/apple'
import TablerSettings2 from '~icons/tabler/settings-2'

const currentTab = ref<'log' | 'foods' | 'settings'>('log')
</script>

<template>
  <div class="container mx-auto flex h-dvh max-w-2xl flex-col bg-accent">
    <main class="flex-1"></main>
    <nav class="flex h-16">
      <Button
        variant="ghost"
        class="flex h-full flex-1 flex-col gap-0 text-muted-foreground"
        :class="{
          'text-red-600': currentTab === 'log',
        }"
        @click="currentTab = 'log'"
      >
        Log
        <TablerSquareRoundedPlus class="size-[1.2rem]"></TablerSquareRoundedPlus>
      </Button>
      <Button
        variant="ghost"
        class="flex h-full flex-1 flex-col gap-0 text-muted-foreground"
        :class="{ 'text-primary': currentTab === 'foods' }"
        @click="currentTab = 'foods'"
      >
        Foods
        <TablerApple class="size-[1.2rem]"></TablerApple>
      </Button>
      <Button
        variant="ghost"
        class="flex h-full flex-1 flex-col gap-0 text-muted-foreground"
        :class="{
          'text-primary': currentTab === 'settings',
        }"
        @click="currentTab = 'settings'"
      >
        Profile
        <TablerSettings2 class="size-[1.2rem]"></TablerSettings2>
      </Button>
    </nav>
  </div>
</template>
