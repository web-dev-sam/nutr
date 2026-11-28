<script setup lang="ts">
import IcnX from '~icons/lucide/x'
import IconButton from './IconButton.vue'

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
      class="fixed inset-0 z-50 flex flex-col justify-end bg-black/40"
      @click.self="emit('close')"
    >
      <div
        class="mx-auto flex w-full max-w-[600px] flex-col rounded-t-2xl border border-b-0 border-border bg-popover text-popover-foreground shadow-lg"
        :class="fullHeight && 'max-h-[92dvh]'"
        style="padding-bottom: env(safe-area-inset-bottom)"
      >
        <div class="flex justify-center pt-2.5 shrink-0">
          <div class="h-1 w-9 rounded-full bg-foreground/15" />
        </div>
        <div class="flex items-center justify-between gap-3 border-b border-border px-5 pt-2 pb-3 shrink-0">
          <div class="min-w-0">
            <h2 class="text-base font-semibold truncate">{{ title }}</h2>
            <p v-if="subtitle" class="text-xs text-muted-foreground mt-0.5 truncate">{{ subtitle }}</p>
          </div>
          <IconButton class="-mr-2" aria-label="Close" @click="emit('close')">
            <IcnX class="size-4" />
          </IconButton>
        </div>
        <slot />
      </div>
    </div>
  </Teleport>
</template>
