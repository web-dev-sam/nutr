<script setup lang="ts">
import { ref, computed } from 'vue'
import { calcMathExpr } from '@/utils/math'
import ModalSheet from './ui/ModalSheet.vue'
import FormLabel from './ui/FormLabel.vue'
import FormInput from './ui/FormInput.vue'
import AppButton from './ui/AppButton.vue'

defineProps<{ recents: { name: string; amount: number }[] }>()
const emit = defineEmits<{ save: [amountStr: string, name: string]; close: [] }>()

const amountStr = ref('')
const name = ref('')

const amount = computed(() => calcMathExpr(amountStr.value))

function submit() {
  if (!amount.value || amount.value <= 0) return
  emit('save', amountStr.value, name.value)
}

function logRecent(r: { name: string; amount: number }) {
  emit('save', String(r.amount), r.name)
}
</script>

<template>
  <ModalSheet title="Log Water" @close="emit('close')">
    <div class="px-5 pt-5 pb-4 flex flex-col gap-5">
      <!-- Recent entries: tap to log instantly -->
      <div v-if="recents.length" class="flex flex-wrap gap-2">
        <button
          v-for="r in recents"
          :key="r.name + r.amount"
          class="flex items-center gap-1.5 h-8 px-2.5 rounded-md bg-secondary transition-colors duration-100 hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] outline-none focus-visible:ring-2 focus-visible:ring-ring"
          @click="logRecent(r)"
        >
          <span class="text-sm font-medium tabular-nums">
            {{ r.amount }}<span class="text-xs font-normal text-muted-foreground">ml</span>
          </span>
          <span v-if="r.name !== 'Water'" class="text-xs text-muted-foreground">{{ r.name }}</span>
        </button>
      </div>

      <div>
        <FormLabel class="mb-2">Amount (ml)</FormLabel>
        <FormInput
          v-model="amountStr"
          class="w-full"
          placeholder="e.g. 320 or 320/2"
          autofocus
          inputmode="text"
          @keyup.enter="submit"
        />
      </div>

      <div>
        <FormLabel class="mb-2">Name (optional)</FormLabel>
        <FormInput
          v-model="name"
          class="w-full"
          placeholder="e.g. Frieren cup"
          @keyup.enter="submit"
        />
      </div>

      <AppButton size="md" :disabled="!amount || amount <= 0" @click="submit">
        Log Water
      </AppButton>
    </div>
  </ModalSheet>
</template>
