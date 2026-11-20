import { computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import type { FoodEntry, FoodGroup, GroupMember } from '@/types'

const GROUP_ACTIVE_MS = 7 * 24 * 60 * 60 * 1000
const groupStore = useLocalStorage<Record<string, FoodGroup>>('nutr-groups', {})

// Groups saved before members were stored hold only batch averages and total weight:
// turn each into a single member so it stays loggable (same as 005_group_members.sql).
type LegacyGroup = Omit<FoodGroup, 'members'> &
  Omit<GroupMember, 'name' | 'amountEaten'> & {
    totalWeight: number
  }
for (const [id, g] of Object.entries(groupStore.value)) {
  if (g.members) continue
  const { totalWeight, proteinPer100g, kcalPer100g, fiberPer100g, carbsPer100g, fatPer100g } =
    g as unknown as LegacyGroup
  groupStore.value[id] = {
    id: g.id,
    name: g.name,
    createdAt: g.createdAt,
    members: [
      {
        name: g.name,
        amountEaten: totalWeight,
        proteinPer100g,
        kcalPer100g,
        fiberPer100g,
        carbsPer100g,
        fatPer100g,
      },
    ],
  }
}

export function useGroups() {
  const allGroups = computed<[string, FoodGroup][]>(() =>
    Object.entries(groupStore.value).sort(([, a], [, b]) => b.createdAt - a.createdAt),
  )

  function isActive(group: FoodGroup): boolean {
    return Date.now() - group.createdAt < GROUP_ACTIVE_MS
  }

  // REQ-28: the group keeps its member entries; portions re-add them scaled.
  function createGroup(entries: FoodEntry[], name: string): string | null {
    if (entries.length < 2) return 'Select at least 2 entries'
    if (entries.reduce((s, e) => s + e.amountEaten, 0) <= 0) return 'Entries have no weight'

    const group: FoodGroup = {
      id: Date.now().toString(),
      name: name.trim() || 'Unnamed Group',
      members: entries.map((e) => ({
        name: e.name,
        amountEaten: e.amountEaten,
        proteinPer100g: e.proteinPer100g,
        kcalPer100g: e.kcalPer100g,
        fiberPer100g: e.fiberPer100g,
        carbsPer100g: e.carbsPer100g,
        fatPer100g: e.fatPer100g,
      })),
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
