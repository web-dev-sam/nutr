<script setup lang="ts">
import { ref } from 'vue'
import ModalSheet from './ui/ModalSheet.vue'
import FormLabel from './ui/FormLabel.vue'
import FormInput from './ui/FormInput.vue'
import AppButton from './ui/AppButton.vue'

const emit = defineEmits<{ save: [kcalBurned: number]; close: [] }>()

const kcalStr = ref('')

function submit() {
  const val = parseFloat(kcalStr.value)
  if (isNaN(val) || val <= 0) return
  emit('save', Math.round(val))
}
</script>

<template>
  <ModalSheet title="Log Exercise" @close="emit('close')">
    <div class="px-5 pt-5 pb-4 flex flex-col gap-5">
      <div>
        <FormLabel class="mb-1">Calories Burned</FormLabel>
        <FormInput
          v-model="kcalStr"
          class="w-full"
          placeholder="e.g. 300"
          autofocus
          inputmode="numeric"
          @keyup.enter="submit"
        />
      </div>
      <AppButton size="md" :disabled="!kcalStr || parseFloat(kcalStr) <= 0" @click="submit">
        Log Exercise
      </AppButton>
    </div>
  </ModalSheet>
</template>
