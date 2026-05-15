<script setup lang="ts">
import IcnX from '~icons/lucide/x'

withDefaults(defineProps<{
  title: string
  subtitle?: string
  fullHeight?: boolean
}>(), {})

const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-50 flex flex-col justify-end"
      style="background: rgba(0,0,0,0.5)"
      @click.self="emit('close')"
    >
      <div
        class="bg-white flex flex-col"
        :class="fullHeight && 'max-h-[92dvh]'"
        style="padding-bottom: env(safe-area-inset-bottom)"
      >
        <div class="flex justify-center pt-3 pb-1 shrink-0">
          <div class="w-10 h-1 bg-gray-200 rounded-full" />
        </div>
        <div class="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <div>
            <h2 class="text-lg font-black">{{ title }}</h2>
            <p v-if="subtitle" class="text-xs text-gray-400 mt-0.5">{{ subtitle }}</p>
          </div>
          <button class="p-1 -mr-1 text-gray-400 active:text-black" @click="emit('close')">
            <IcnX class="w-5 h-5" />
          </button>
        </div>
        <slot />
      </div>
    </div>
  </Teleport>
</template>
