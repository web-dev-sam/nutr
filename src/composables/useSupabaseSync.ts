import { ref, watch, nextTick } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import type { FoodEntry, FoodGroup, UserProfile } from '@/types'
import { useSupabase } from './useSupabase'

type FoodStore = Record<string, Record<string, FoodEntry>>

type SyncOp =
  | { type: 'upsertEntry'; id: string; entry: FoodEntry }
  | { type: 'deleteEntry'; id: string }
  | { type: 'upsertGroup'; id: string; group: FoodGroup }
  | { type: 'deleteGroup'; id: string }
  | { type: 'upsertSettings'; profile: UserProfile; proteinGoalOverride: number | null; fiberGoal: number; carbsGoalOverride: number | null; fatGoalOverride: number | null; waterGoalOverride: number | null }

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
const waterGoalOverride = useLocalStorage<number | null>('nutr-water-goal', null, {
  serializer: {
    read: (v) => { const n = Number.parseFloat(v); return Number.isNaN(n) ? null : n },
    write: (v) => (v == null ? '' : String(v)),
  },
})
const syncQueue = useLocalStorage<SyncOp[]>('nutr-sync-queue', [])

const syncStatus = ref<'idle' | 'syncing' | 'error' | 'ok'>('idle')
const syncError = ref<string | null>(null)
const lastSync = ref<Date | null>(null)
const isOnline = ref(navigator.onLine)

let isPulling = false
let isWatching = false

export function useSupabaseSync() {
  const { getClient, isConfigured } = useSupabase()

  // ── row builders ───────────────────────────────────────────────────────────

  function entryRow(id: string, e: FoodEntry) {
    return {
      id,
      date: e.date,
      name: e.name,
      amount_eaten: e.amountEaten,
      protein_per100g: e.proteinPer100g,
      kcal_per100g: e.kcalPer100g ?? null,
      fiber_per100g: e.fiberPer100g ?? null,
      carbs_per100g: e.carbsPer100g ?? null,
      fat_per100g: e.fatPer100g ?? null,
      container_start: e.containerStart ?? null,
      container_end: e.containerEnd ?? null,
      start_auto_filled: e.startAutoFilled ?? null,
      group_id: e.groupId ?? null,
      percentage: e.percentage ?? null,
      is_water: e.isWater ?? null,
    }
  }

  function groupRow(id: string, g: FoodGroup) {
    return {
      id,
      name: g.name,
      protein_per100g: g.proteinPer100g,
      kcal_per100g: g.kcalPer100g ?? null,
      fiber_per100g: g.fiberPer100g ?? null,
      carbs_per100g: g.carbsPer100g ?? null,
      fat_per100g: g.fatPer100g ?? null,
      total_weight: g.totalWeight,
      created_at_ms: g.createdAt,
    }
  }

  function settingsRow(p: UserProfile, proteinOverride: number | null, fiber: number, carbsOverride: number | null, fatOverride: number | null, waterOverride: number | null) {
    return {
      id: 'default',
      weight: p.weight,
      height: p.height,
      age: p.age,
      gender: p.gender,
      activity: p.activity,
      goal: p.goal,
      protein_goal_override: proteinOverride ?? null,
      fiber_goal: fiber,
      carbs_goal_override: carbsOverride ?? null,
      fat_goal_override: fatOverride ?? null,
      water_goal_override: waterOverride ?? null,
      updated_at: new Date().toISOString(),
    }
  }

  // ── execute a single op against remote ────────────────────────────────────

  async function execOp(op: SyncOp): Promise<void> {
    const client = getClient()
    if (!client) return
    switch (op.type) {
      case 'upsertEntry':
        await client.from('food_entries').upsert(entryRow(op.id, op.entry)).throwOnError()
        break
      case 'deleteEntry':
        await client.from('food_entries').delete().eq('id', op.id).throwOnError()
        break
      case 'upsertGroup':
        await client.from('food_groups').upsert(groupRow(op.id, op.group)).throwOnError()
        break
      case 'deleteGroup':
        await client.from('food_groups').delete().eq('id', op.id).throwOnError()
        break
      case 'upsertSettings':
        await client.from('user_settings').upsert(settingsRow(op.profile, op.proteinGoalOverride, op.fiberGoal, op.carbsGoalOverride, op.fatGoalOverride, op.waterGoalOverride)).throwOnError()
        break
    }
  }

  // ── dispatch: execute now if online, queue if offline ─────────────────────

  function dispatch(op: SyncOp) {
    if (!isConfigured.value) return
    if (isOnline.value) {
      execOp(op).catch((e) => {
        syncStatus.value = 'error'
        syncError.value = e instanceof Error ? e.message : String(e)
        syncQueue.value = [...syncQueue.value, op]
      })
    } else {
      syncQueue.value = [...syncQueue.value, op]
    }
  }

  // ── pull: remote → local (overwrites everything) ──────────────────────────

  async function pullAllFromRemote() {
    if (!isConfigured.value) return
    const client = getClient()
    if (!client) return

    isPulling = true
    syncStatus.value = 'syncing'
    syncError.value = null

    try {
      const [entriesRes, groupsRes, settingsRes] = await Promise.all([
        client.from('food_entries').select('*').throwOnError(),
        client.from('food_groups').select('*').throwOnError(),
        client.from('user_settings').select('*').maybeSingle().throwOnError(),
      ])

      foodStore.value = {}
      groupStore.value = {}

      if (entriesRes.data) {
        for (const row of entriesRes.data) {
          const dateStr = typeof row.date === 'string' ? row.date.slice(0, 10) : String(row.date)
          if (!foodStore.value[dateStr]) foodStore.value[dateStr] = {}
          foodStore.value[dateStr][row.id] = {
            name: row.name,
            amountEaten: row.amount_eaten,
            proteinPer100g: row.protein_per100g,
            kcalPer100g: row.kcal_per100g ?? undefined,
            fiberPer100g: row.fiber_per100g ?? undefined,
            carbsPer100g: row.carbs_per100g ?? undefined,
            fatPer100g: row.fat_per100g ?? undefined,
            date: dateStr,
            containerStart: row.container_start ?? undefined,
            containerEnd: row.container_end ?? undefined,
            startAutoFilled: row.start_auto_filled ?? undefined,
            groupId: row.group_id ?? undefined,
            percentage: row.percentage ?? undefined,
            isWater: row.is_water ?? undefined,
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
            carbsPer100g: row.carbs_per100g ?? undefined,
            fatPer100g: row.fat_per100g ?? undefined,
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
        carbsGoalOverride.value = s.carbs_goal_override ?? null
        fatGoalOverride.value = s.fat_goal_override ?? null
        waterGoalOverride.value = s.water_goal_override ?? null
      }

      syncQueue.value = []
      // nextTick flushes watchers while isPulling is still true, preventing
      // the pulled data from being dispatched back to remote.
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

  // ── flushAndPull: drain queue then sync from remote ───────────────────────

  async function flushAndPull() {
    if (!isConfigured.value) return
    syncStatus.value = 'syncing'
    syncError.value = null

    if (syncQueue.value.length > 0) {
      const ops = [...syncQueue.value]
      try {
        for (const op of ops) await execOp(op)
        syncQueue.value = []
      } catch (e) {
        syncStatus.value = 'error'
        syncError.value = e instanceof Error ? e.message : String(e)
        return
      }
    }

    await pullAllFromRemote()
  }

  // ── push all: local → remote (destructive, for manual use) ───────────────

  async function pushAllToRemote() {
    if (!isConfigured.value) return
    const client = getClient()
    if (!client) return

    syncStatus.value = 'syncing'
    syncError.value = null

    try {
      await Promise.all([
        client.from('food_entries').delete().neq('id', '').throwOnError(),
        client.from('food_groups').delete().neq('id', '').throwOnError(),
        client.from('user_settings').delete().eq('id', 'default').throwOnError(),
      ])

      const entryRows = Object.values(foodStore.value).flatMap((day) =>
        Object.entries(day).map(([id, e]) => entryRow(id, e)),
      )
      if (entryRows.length) await client.from('food_entries').insert(entryRows).throwOnError()

      const groupRows = Object.entries(groupStore.value).map(([id, g]) => groupRow(id, g))
      if (groupRows.length) await client.from('food_groups').insert(groupRows).throwOnError()

      if (profile.value) {
        await client.from('user_settings').upsert(
          settingsRow(profile.value, proteinGoalOverride.value, fiberGoal.value, carbsGoalOverride.value, fatGoalOverride.value, waterGoalOverride.value),
        ).throwOnError()
      }

      syncQueue.value = []
      syncStatus.value = 'ok'
      lastSync.value = new Date()
    } catch (e) {
      syncStatus.value = 'error'
      syncError.value = e instanceof Error ? e.message : String(e)
    }
  }

  // ── watchers ──────────────────────────────────────────────────────────────

  function startWatching() {
    if (isWatching) return
    isWatching = true

    window.addEventListener('online', () => {
      isOnline.value = true
      flushAndPull()
    })
    window.addEventListener('offline', () => {
      isOnline.value = false
    })

    watch(
      foodStore,
      (newStore, prevStore) => {
        if (!isConfigured.value || isPulling) return
        for (const [date, prevDay] of Object.entries(prevStore ?? {})) {
          const newDay = newStore[date] ?? {}
          for (const id of Object.keys(prevDay)) {
            if (!newDay[id]) dispatch({ type: 'deleteEntry', id })
          }
        }
        for (const [, day] of Object.entries(newStore)) {
          for (const [id, entry] of Object.entries(day)) {
            const prev = prevStore?.[entry.date]?.[id]
            if (!prev || JSON.stringify(prev) !== JSON.stringify(entry)) {
              dispatch({ type: 'upsertEntry', id, entry: { ...entry } })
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
          if (!newGroups[id]) dispatch({ type: 'deleteGroup', id })
        }
        for (const [id, group] of Object.entries(newGroups)) {
          if (!prevGroups?.[id] || JSON.stringify(prevGroups[id]) !== JSON.stringify(group)) {
            dispatch({ type: 'upsertGroup', id, group: { ...group } })
          }
        }
      },
      { deep: true },
    )

    watch(
      [profile, proteinGoalOverride, fiberGoal, carbsGoalOverride, fatGoalOverride, waterGoalOverride],
      () => {
        if (!isConfigured.value || isPulling || !profile.value) return
        dispatch({
          type: 'upsertSettings',
          profile: { ...profile.value },
          proteinGoalOverride: proteinGoalOverride.value,
          fiberGoal: fiberGoal.value,
          carbsGoalOverride: carbsGoalOverride.value,
          fatGoalOverride: fatGoalOverride.value,
          waterGoalOverride: waterGoalOverride.value,
        })
      },
      { deep: true },
    )
  }

  return {
    syncStatus,
    syncError,
    lastSync,
    isOnline,
    pullAllFromRemote,
    pushAllToRemote,
    flushAndPull,
    startWatching,
  }
}
