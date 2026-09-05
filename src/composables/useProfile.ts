import { computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import type { UserProfile } from '@/types'
import { calcBMR, calcTDEE, calcProteinGoal, calcCarbsGoal, calcFatGoal } from '@/utils/nutrition'

const profile = useLocalStorage<UserProfile | null>('nutr-profile', null, {
  serializer: {
    read: (v) => { try { return JSON.parse(v) } catch { return null } },
    write: JSON.stringify,
  },
})
const proteinGoalOverride = useLocalStorage<number | null>('nutr-protein-goal', null, {
  serializer: {
    read: (v) => { const n = Number.parseFloat(v); return Number.isNaN(n) ? null : n },
    write: (v) => (v == null ? '' : String(v)),
  },
})
const fiberGoal = useLocalStorage<number>('nutr-fiber-goal', 25)
const calorieGoal = useLocalStorage<number | null>('nutr-calorie-goal', null, {
  serializer: {
    read: (v) => { const n = Number.parseFloat(v); return Number.isNaN(n) ? null : n },
    write: (v) => (v == null ? '' : String(v)),
  },
})
const waterGoalOverride = useLocalStorage<number | null>('nutr-water-goal', null, {
  serializer: {
    read: (v) => { const n = Number.parseFloat(v); return Number.isNaN(n) ? null : n },
    write: (v) => (v == null ? '' : String(v)),
  },
})
const carbsGoalOverride = useLocalStorage<number | null>('nutr-carbs-goal', null, {
  serializer: {
    read: (v) => { const n = Number.parseFloat(v); return Number.isNaN(n) ? null : n },
    write: (v) => (v == null ? '' : String(v)),
  },
})
const fatGoalOverride = useLocalStorage<number | null>('nutr-fat-goal', null, {
  serializer: {
    read: (v) => { const n = Number.parseFloat(v); return Number.isNaN(n) ? null : n },
    write: (v) => (v == null ? '' : String(v)),
  },
})

export function useProfile() {
  const hasProfile = computed(() => profile.value !== null)

  const bmr = computed(() => {
    const p = profile.value
    if (!p) return 2000
    return calcBMR(
      parseFloat(p.weight) || 70,
      parseFloat(p.height) || 170,
      parseFloat(p.age) || 30,
      p.gender ?? 0.5,
    )
  })

  const tdee = computed(() => calcTDEE(bmr.value, profile.value?.activity ?? 0.5))

  const calculatedProteinGoal = computed(() => {
    const p = profile.value
    if (!p) return 160
    const cg = calorieGoal.value
    const deficitRatio = (cg != null && cg < tdee.value)
      ? Math.max(0, (tdee.value - cg) / tdee.value)
      : 0
    return calcProteinGoal(
      parseFloat(p.weight) || 70,
      parseFloat(p.age) || 30,
      p.goal ?? 0.5,
      p.activity ?? 0.5,
      deficitRatio,
    )
  })

  const proteinGoal = computed(() => proteinGoalOverride.value ?? calculatedProteinGoal.value)

  const calculatedFatGoal = computed(() => calcFatGoal(calorieGoal.value ?? tdee.value))
  const fatGoal = computed(() => fatGoalOverride.value ?? calculatedFatGoal.value)

  const calculatedCarbsGoal = computed(() =>
    calcCarbsGoal(calorieGoal.value ?? tdee.value, proteinGoal.value, fatGoal.value),
  )
  const carbsGoal = computed(() => carbsGoalOverride.value ?? calculatedCarbsGoal.value)

  // Default water goal: 30ml per kg of bodyweight.
  const calculatedWaterGoal = computed(() => Math.round((parseFloat(profile.value?.weight ?? '') || 70) * 30))
  const waterGoal = computed(() => waterGoalOverride.value ?? calculatedWaterGoal.value)

  function saveProfile(p: UserProfile) {
    profile.value = p
  }

  return { profile, hasProfile, tdee, proteinGoal, proteinGoalOverride, fiberGoal, calorieGoal, calculatedProteinGoal, carbsGoal, carbsGoalOverride, calculatedCarbsGoal, fatGoal, fatGoalOverride, calculatedFatGoal, waterGoal, waterGoalOverride, calculatedWaterGoal, saveProfile }
}
