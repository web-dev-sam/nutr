<script setup lang="ts">
import { reactive, computed } from 'vue'
import { useProfile } from '@/composables/useProfile'
import type { UserProfile } from '@/types'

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
  <div class="h-dvh flex flex-col px-6 py-10 overflow-y-auto">
    <div class="mb-10">
      <h1 class="text-4xl font-black tracking-tight">Nutr.</h1>
      <p class="text-gray-500 mt-1 text-sm">Configure your baseline.</p>
    </div>

    <div class="grid grid-cols-3 gap-4 mb-8">
      <div>
        <label class="field-label">Weight (kg)</label>
        <input
          v-model="form.weight"
          type="number"
          inputmode="decimal"
          placeholder="70"
          class="field-input"
        />
      </div>
      <div>
        <label class="field-label">Height (cm)</label>
        <input
          v-model="form.height"
          type="number"
          inputmode="decimal"
          placeholder="175"
          class="field-input"
        />
      </div>
      <div>
        <label class="field-label">Age</label>
        <input
          v-model="form.age"
          type="number"
          inputmode="numeric"
          placeholder="30"
          class="field-input"
        />
      </div>
    </div>

    <div class="mb-8">
      <div class="flex justify-between items-center mb-3">
        <span class="field-label">Gender Profile</span>
        <span class="text-sm font-semibold">{{ genderLabel }}</span>
      </div>
      <input type="range" v-model.number="form.gender" min="0" max="1" step="0.01" />
      <div class="flex justify-between mt-1.5">
        <span class="text-[10px] text-gray-400">Female</span>
        <span class="text-[10px] text-gray-400">Male</span>
      </div>
    </div>

    <div class="mb-8">
      <div class="flex justify-between items-center mb-3">
        <span class="field-label">Activity Level</span>
        <span class="text-sm font-semibold">{{ activityLabel }}</span>
      </div>
      <input type="range" v-model.number="form.activity" min="0" max="1" step="0.01" />
      <div class="flex justify-between mt-1.5">
        <span class="text-[10px] text-gray-400">Sedentary</span>
        <span class="text-[10px] text-gray-400">Very Active</span>
      </div>
    </div>

    <div class="mb-10">
      <div class="flex justify-between items-center mb-3">
        <span class="field-label">Primary Focus</span>
        <span class="text-sm font-semibold">{{ goalLabel }}</span>
      </div>
      <input type="range" v-model.number="form.goal" min="0" max="1" step="0.01" />
      <div class="flex justify-between mt-1.5">
        <span class="text-[10px] text-gray-400">Cardio/Lean</span>
        <span class="text-[10px] text-gray-400">Bulking</span>
      </div>
    </div>

    <div class="mt-auto">
      <button
        class="w-full bg-black text-white font-bold uppercase tracking-widest py-4 text-sm active:opacity-80"
        @click="submit"
      >
        Calculate &amp; Start
      </button>
    </div>
  </div>
</template>

<style scoped>
.field-label {
  display: block;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #9ca3af;
  margin-bottom: 4px;
}
.field-input {
  width: 100%;
  border-bottom: 2px solid #000;
  padding-bottom: 4px;
  font-size: 20px;
  font-weight: 700;
  outline: none;
  background: transparent;
}
</style>
