import { computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import type { FoodEntry, FoodGroup } from '@/types'

const GROUP_ACTIVE_MS = 7 * 24 * 60 * 60 * 1000
const groupStore = useLocalStorage<Record<string, FoodGroup>>('nutr-groups', {})

export function useGroups() {
  const allGroups = computed<[string, FoodGroup][]>(() =>
    Object.entries(groupStore.value).sort(([, a], [, b]) => b.createdAt - a.createdAt),
  )

  function isActive(group: FoodGroup): boolean {
    return Date.now() - group.createdAt < GROUP_ACTIVE_MS
  }

  // REQ-28: weighted-average nutrients across member entries
  function createGroup(entries: FoodEntry[], name: string): string | null {
    if (entries.length < 2) return 'Select at least 2 entries'
    const totalWeight = entries.reduce((s, e) => s + e.amountEaten, 0)
    if (totalWeight <= 0) return 'Entries have no weight'

    const proteinPer100g =
      entries.reduce((s, e) => s + e.proteinPer100g * e.amountEaten, 0) / totalWeight
    const hasKcal = entries.some((e) => e.kcalPer100g != null)
    const kcalPer100g = hasKcal
      ? entries.reduce((s, e) => s + (e.kcalPer100g ?? 0) * e.amountEaten, 0) / totalWeight
      : undefined
    const hasFiber = entries.some((e) => e.fiberPer100g != null)
    const fiberPer100g = hasFiber
      ? entries.reduce((s, e) => s + (e.fiberPer100g ?? 0) * e.amountEaten, 0) / totalWeight
      : undefined
    const hasCarbs = entries.some((e) => e.carbsPer100g != null)
    const carbsPer100g = hasCarbs
      ? entries.reduce((s, e) => s + (e.carbsPer100g ?? 0) * e.amountEaten, 0) / totalWeight
      : undefined
    const hasFat = entries.some((e) => e.fatPer100g != null)
    const fatPer100g = hasFat
      ? entries.reduce((s, e) => s + (e.fatPer100g ?? 0) * e.amountEaten, 0) / totalWeight
      : undefined

    const group: FoodGroup = {
      id: Date.now().toString(),
      name: name.trim() || 'Unnamed Group',
      proteinPer100g: Math.round(proteinPer100g * 10) / 10,
      kcalPer100g: kcalPer100g != null ? Math.round(kcalPer100g) : undefined,
      fiberPer100g: fiberPer100g != null ? Math.round(fiberPer100g * 10) / 10 : undefined,
      carbsPer100g: carbsPer100g != null ? Math.round(carbsPer100g * 10) / 10 : undefined,
      fatPer100g: fatPer100g != null ? Math.round(fatPer100g * 10) / 10 : undefined,
      totalWeight,
      createdAt: Date.now(),
    }
    groupStore.value[group.id] = group
    return null
  }

  // REQ-31b: group can always be deleted
  function deleteGroup(id: string) {
    delete groupStore.value[id]
  }

  return { allGroups, isActive, createGroup, deleteGroup }
}
