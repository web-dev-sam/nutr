import { ref, watch, nextTick } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import type { FoodEntry, FoodGroup, UserProfile } from '@/types'
import { useSupabase } from './useSupabase'

// Mirror the same module-level refs used by the other composables
type FoodStore = Record<string, Record<string, FoodEntry>>

const foodStore = useLocalStorage<FoodStore>('nutr-foods', {})
const groupStore = useLocalStorage<Record<string, FoodGroup>>('nutr-groups', {})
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

// Module-level state shared across composable calls
const syncStatus = ref<'idle' | 'syncing' | 'error' | 'ok'>('idle')
const syncError = ref<string | null>(null)
const lastSync = ref<Date | null>(null)
let isPulling = false
let isWatching = false

export function useSupabaseSync() {
  const { getClient, deviceId, isConfigured } = useSupabase()

  // ── entry upsert/delete ────────────────────────────────────────────────────

  async function upsertEntry(id: string, entry: FoodEntry) {
    const client = getClient()
    if (!client) return
    await client.from('food_entries').upsert({
      id,
      device_id: deviceId.value,
      date: entry.date,
      name: entry.name,
      amount_eaten: entry.amountEaten,
      protein_per100g: entry.proteinPer100g,
      kcal_per100g: entry.kcalPer100g ?? null,
      fiber_per100g: entry.fiberPer100g ?? null,
      container_start: entry.containerStart ?? null,
      container_end: entry.containerEnd ?? null,
      start_auto_filled: entry.startAutoFilled ?? null,
      group_id: entry.groupId ?? null,
      percentage: entry.percentage ?? null,
    })
  }

  async function deleteEntry(id: string) {
    const client = getClient()
    if (!client) return
    await client.from('food_entries').delete().eq('id', id).eq('device_id', deviceId.value)
  }

  // ── group upsert/delete ────────────────────────────────────────────────────

  async function upsertGroup(id: string, group: FoodGroup) {
    const client = getClient()
    if (!client) return
    await client.from('food_groups').upsert({
      id,
      device_id: deviceId.value,
      name: group.name,
      protein_per100g: group.proteinPer100g,
      kcal_per100g: group.kcalPer100g ?? null,
      fiber_per100g: group.fiberPer100g ?? null,
      total_weight: group.totalWeight,
      created_at_ms: group.createdAt,
    })
  }

  async function deleteGroup(id: string) {
    const client = getClient()
    if (!client) return
    await client.from('food_groups').delete().eq('id', id).eq('device_id', deviceId.value)
  }

  // ── settings upsert ────────────────────────────────────────────────────────

  async function upsertSettings() {
    const client = getClient()
    if (!client || !profile.value) return
    await client.from('user_settings').upsert({
      device_id: deviceId.value,
      weight: profile.value.weight,
      height: profile.value.height,
      age: profile.value.age,
      gender: profile.value.gender,
      activity: profile.value.activity,
      goal: profile.value.goal,
      protein_goal_override: proteinGoalOverride.value ?? null,
      fiber_goal: fiberGoal.value,
      updated_at: new Date().toISOString(),
    })
  }

  // ── remote → local (overwrite: clears local first) ───────────────────────

  async function pullAllFromRemote() {
    if (!isConfigured.value) return
    const client = getClient()
    if (!client) return

    isPulling = true
    syncStatus.value = 'syncing'
    syncError.value = null

    try {
      const [entriesRes, groupsRes, settingsRes] = await Promise.all([
        client.from('food_entries').select('*').eq('device_id', deviceId.value),
        client.from('food_groups').select('*').eq('device_id', deviceId.value),
        client.from('user_settings').select('*').eq('device_id', deviceId.value).maybeSingle(),
      ])

      foodStore.value = {}
      groupStore.value = {}

      if (entriesRes.data) {
        for (const row of entriesRes.data) {
          const dateStr: string =
            typeof row.date === 'string' ? row.date.slice(0, 10) : String(row.date)
          if (!foodStore.value[dateStr]) foodStore.value[dateStr] = {}
          foodStore.value[dateStr][row.id] = {
            name: row.name,
            amountEaten: row.amount_eaten,
            proteinPer100g: row.protein_per100g,
            kcalPer100g: row.kcal_per100g ?? undefined,
            fiberPer100g: row.fiber_per100g ?? undefined,
            date: dateStr,
            containerStart: row.container_start ?? undefined,
            containerEnd: row.container_end ?? undefined,
            startAutoFilled: row.start_auto_filled ?? undefined,
            groupId: row.group_id ?? undefined,
            percentage: row.percentage ?? undefined,
          }
        }
      }

      if (groupsRes.data) {
        for (const row of groupsRes.data) {
          groupStore.value[row.id] = {
            id: row.id,
            name: row.name,
            proteinPer100g: row.protein_per100g,
            kcalPer100g: row.kcal_per100g ?? undefined,
            fiberPer100g: row.fiber_per100g ?? undefined,
            totalWeight: row.total_weight,
            createdAt: row.created_at_ms,
          }
        }
      }

      if (settingsRes.data) {
        const s = settingsRes.data
        profile.value = {
          weight: s.weight,
          height: s.height,
          age: s.age,
          gender: s.gender,
          activity: s.activity,
          goal: s.goal,
        }
        proteinGoalOverride.value = s.protein_goal_override ?? null
        fiberGoal.value = s.fiber_goal ?? 25
      }

      await nextTick()
      syncStatus.value = 'ok'
      lastSync.value = new Date()
    } catch (e) {
      syncStatus.value = 'error'
      syncError.value = e instanceof Error ? e.message : String(e)
    } finally {
      isPulling = false
    }
  }

  // ── remote → local (startup merge, local wins on conflict) ─────────────────

  async function pullFromRemote() {
    if (!isConfigured.value) return
    const client = getClient()
    if (!client) return

    isPulling = true
    syncStatus.value = 'syncing'
    syncError.value = null

    try {
      const [entriesRes, groupsRes] = await Promise.all([
        client.from('food_entries').select('*').eq('device_id', deviceId.value),
        client.from('food_groups').select('*').eq('device_id', deviceId.value),
      ])

      if (entriesRes.data) {
        for (const row of entriesRes.data) {
          const dateStr: string =
            typeof row.date === 'string' ? row.date.slice(0, 10) : String(row.date)
          if (!foodStore.value[dateStr]) foodStore.value[dateStr] = {}
          if (!foodStore.value[dateStr][row.id]) {
            foodStore.value[dateStr][row.id] = {
              name: row.name,
              amountEaten: row.amount_eaten,
              proteinPer100g: row.protein_per100g,
              kcalPer100g: row.kcal_per100g ?? undefined,
              fiberPer100g: row.fiber_per100g ?? undefined,
              date: dateStr,
              containerStart: row.container_start ?? undefined,
              containerEnd: row.container_end ?? undefined,
              startAutoFilled: row.start_auto_filled ?? undefined,
              groupId: row.group_id ?? undefined,
              percentage: row.percentage ?? undefined,
            }
          }
        }
      }

      if (groupsRes.data) {
        for (const row of groupsRes.data) {
          if (!groupStore.value[row.id]) {
            groupStore.value[row.id] = {
              id: row.id,
              name: row.name,
              proteinPer100g: row.protein_per100g,
              kcalPer100g: row.kcal_per100g ?? undefined,
              fiberPer100g: row.fiber_per100g ?? undefined,
              totalWeight: row.total_weight,
              createdAt: row.created_at_ms,
            }
          }
        }
      }

      await nextTick()
      syncStatus.value = 'ok'
      lastSync.value = new Date()
    } catch (e) {
      syncStatus.value = 'error'
      syncError.value = e instanceof Error ? e.message : String(e)
    } finally {
      isPulling = false
    }
  }

  // ── local → remote (full upload, e.g. after first entering API keys) ───────

  async function pushAllToRemote() {
    if (!isConfigured.value) return
    const client = getClient()
    if (!client) return

    // Guard: nothing to push → do not touch remote data
    const entryRows: object[] = []
    for (const [, day] of Object.entries(foodStore.value)) {
      for (const [id, entry] of Object.entries(day)) {
        entryRows.push({
          id,
          device_id: deviceId.value,
          date: entry.date,
          name: entry.name,
          amount_eaten: entry.amountEaten,
          protein_per100g: entry.proteinPer100g,
          kcal_per100g: entry.kcalPer100g ?? null,
          fiber_per100g: entry.fiberPer100g ?? null,
          container_start: entry.containerStart ?? null,
          container_end: entry.containerEnd ?? null,
          start_auto_filled: entry.startAutoFilled ?? null,
          group_id: entry.groupId ?? null,
          percentage: entry.percentage ?? null,
        })
      }
    }
    if (entryRows.length === 0) return

    syncStatus.value = 'syncing'
    syncError.value = null

    try {
      // Clear all existing remote data for this device first
      await Promise.all([
        client.from('food_entries').delete().eq('device_id', deviceId.value),
        client.from('food_groups').delete().eq('device_id', deviceId.value),
        client.from('user_settings').delete().eq('device_id', deviceId.value),
      ])

      await client.from('food_entries').insert(entryRows)

      const groupRows = Object.entries(groupStore.value).map(([id, g]) => ({
        id,
        device_id: deviceId.value,
        name: g.name,
        protein_per100g: g.proteinPer100g,
        kcal_per100g: g.kcalPer100g ?? null,
        fiber_per100g: g.fiberPer100g ?? null,
        total_weight: g.totalWeight,
        created_at_ms: g.createdAt,
      }))
      if (groupRows.length) await client.from('food_groups').insert(groupRows)

      await upsertSettings()
      await pullFromRemote()
    } catch (e) {
      syncStatus.value = 'error'
      syncError.value = e instanceof Error ? e.message : String(e)
    }
  }

  // ── watchers (call once from App.vue) ─────────────────────────────────────

  function startWatching() {
    if (isWatching) return
    isWatching = true

    watch(
      foodStore,
      (newStore, prevStore) => {
        if (!isConfigured.value || isPulling) return
        // Detect deleted entries
        for (const [date, prevDay] of Object.entries(prevStore ?? {})) {
          const newDay = newStore[date] ?? {}
          for (const id of Object.keys(prevDay)) {
            if (!newDay[id]) deleteEntry(id)
          }
        }
        // Detect added / changed entries
        for (const [, day] of Object.entries(newStore)) {
          for (const [id, entry] of Object.entries(day)) {
            const prev = prevStore?.[entry.date]?.[id]
            if (!prev || JSON.stringify(prev) !== JSON.stringify(entry)) {
              upsertEntry(id, entry)
            }
          }
        }
      },
      { deep: true },
    )

    watch(
      groupStore,
      (newGroups, prevGroups) => {
        if (!isConfigured.value || isPulling) return
        for (const id of Object.keys(prevGroups ?? {})) {
          if (!newGroups[id]) deleteGroup(id)
        }
        for (const [id, group] of Object.entries(newGroups)) {
          if (!prevGroups?.[id] || JSON.stringify(prevGroups[id]) !== JSON.stringify(group)) {
            upsertGroup(id, group)
          }
        }
      },
      { deep: true },
    )

    watch(
      [profile, proteinGoalOverride, fiberGoal],
      () => {
        if (!isConfigured.value || isPulling) return
        upsertSettings()
      },
      { deep: true },
    )
  }

  return {
    syncStatus,
    syncError,
    lastSync,
    pullFromRemote,
    pullAllFromRemote,
    pushAllToRemote,
    startWatching,
  }
}
