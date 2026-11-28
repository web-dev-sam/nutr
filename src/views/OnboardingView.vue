<script setup lang="ts">
import { reactive, computed } from 'vue'
import { useProfile } from '@/composables/useProfile'
import type { UserProfile } from '@/types'
import AppButton from '@/components/ui/AppButton.vue'
import FormLabel from '@/components/ui/FormLabel.vue'
import FormInput from '@/components/ui/FormInput.vue'
import LabeledSlider from '@/components/ui/LabeledSlider.vue'

const { saveProfile } = useProfile()

const form = reactive<UserProfile>({
  weight: '70',
  height: '175',
  age: '30',
  gender: 0.5,
  activity: 0.5,
  goal: 0.5,
})

const activityLabel = computed(() => {
  if (form.activity < 0.2) return 'Sedentary'
  if (form.activity < 0.4) return 'Light'
  if (form.activity < 0.6) return 'Moderate'
  if (form.activity < 0.8) return 'Active'
  return 'Very Active'
})

const goalLabel = computed(() => {
  if (form.goal < 0.2) return 'Cardio'
  if (form.goal < 0.4) return 'Lean'
  if (form.goal < 0.6) return 'Maintenance'
  if (form.goal < 0.8) return 'Muscle'
  return 'Bulking'
})

const genderLabel = computed(() => {
  if (form.gender < 0.3) return 'Female'
  if (form.gender > 0.7) return 'Male'
  return 'Non-binary'
})

function submit() {
  if (!form.weight || !form.height || !form.age) return
  saveProfile({ ...form })
}
</script>

<template>
  <div class="h-dvh flex flex-col bg-background px-6 py-10 overflow-y-auto">
    <div class="mb-10">
      <h1 class="text-3xl font-semibold tracking-tight">Nutr.</h1>
      <p class="text-muted-foreground mt-1 text-sm">Configure your baseline.</p>
    </div>

    <div class="grid grid-cols-3 gap-3 mb-8">
      <div>
        <FormLabel class="mb-2">Weight (kg)</FormLabel>
        <FormInput
          v-model="form.weight"
          variant="field"
          class="w-full"
          type="number"
          inputmode="decimal"
          placeholder="70"
        />
      </div>
      <div>
        <FormLabel class="mb-2">Height (cm)</FormLabel>
        <FormInput
          v-model="form.height"
          variant="field"
          class="w-full"
          type="number"
          inputmode="decimal"
          placeholder="175"
        />
      </div>
      <div>
        <FormLabel class="mb-2">Age</FormLabel>
        <FormInput
          v-model="form.age"
          variant="field"
          class="w-full"
          type="number"
          inputmode="numeric"
          placeholder="30"
        />
      </div>
    </div>

    <LabeledSlider
      v-model="form.gender"
      class="mb-8"
      label="Gender Profile"
      :value-label="genderLabel"
      min-label="Female"
      max-label="Male"
    />

    <LabeledSlider
      v-model="form.activity"
      class="mb-8"
      label="Activity Level"
      :value-label="activityLabel"
      min-label="Sedentary"
      max-label="Very Active"
    />

    <LabeledSlider
      v-model="form.goal"
      class="mb-10"
      label="Primary Focus"
      :value-label="goalLabel"
      min-label="Cardio/Lean"
      max-label="Bulking"
    />

    <div class="mt-auto">
      <AppButton @click="submit">Calculate &amp; Start</AppButton>
    </div>
  </div>
</template>
