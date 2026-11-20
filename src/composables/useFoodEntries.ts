import { computed, ref } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { useDateNavigation } from './useDateNavigation'
import { calcMathExpr } from '@/utils/math'
import { calcEntryNutrients } from '@/utils/nutrition'
import type { FoodEntry, FoodEntryDraft, FoodGroup } from '@/types'

type Store = Record<string, Record<string, FoodEntry>>

const store = useLocalStorage<Store>('nutr-foods', {})
const { currentDateString } = useDateNavigation()
const editingId = ref<string | null>(null)

export function useFoodEntries() {
  // Water entries live in the same store but are never shown as log items,
  // never selectable, and never suggested as foods — filter them out here.
  const todaysEntries = computed<[string, FoodEntry][]>(() =>
    Object.entries(store.value[currentDateString.value] ?? {})
      .filter(([, e]) => !e.isWater)
      .sort(([a], [b]) => a.localeCompare(b)),
  )

  const allEntries = computed<FoodEntry[]>(() =>
    Object.values(store.value).flatMap((d) => Object.values(d).filter((e) => !e.isWater)),
  )

  // ── Water ──────────────────────────────────────────────────────────────────
  const totalWater = computed(() =>
    Object.values(store.value[currentDateString.value] ?? {})
      .filter((e) => e.isWater)
      .reduce((s, e) => s + e.amountEaten, 0),
  )

  function getDayWater(date: string): number {
    return Object.values(store.value[date] ?? {})
      .filter((e) => e.isWater)
      .reduce((s, e) => s + e.amountEaten, 0)
  }

  // Distinct {name, amount} from past water entries, newest first — quick-add buttons.
  const recentWaters = computed<{ name: string; amount: number }[]>(() => {
    const seen = new Set<string>()
    const result: { name: string; amount: number }[] = []
    const waters = Object.values(store.value)
      .flatMap((day) => Object.entries(day))
      .filter(([, e]) => e.isWater)
      .sort(([a], [b]) => b.localeCompare(a)) // id desc = newest first
    for (const [, e] of waters) {
      const key = `${e.name}|${e.amountEaten}`
      if (seen.has(key)) continue
      seen.add(key)
      result.push({ name: e.name, amount: e.amountEaten })
      if (result.length >= 6) break
    }
    return result
  })

  function saveWater(amountStr: string, name: string): boolean {
    const ml = calcMathExpr(amountStr)
    if (!ml || ml <= 0) return false
    const date = currentDateString.value
    if (!store.value[date]) store.value[date] = {}
    store.value[date][Date.now().toString()] = {
      name: name.trim() || 'Water',
      amountEaten: ml,
      proteinPer100g: 0,
      kcalPer100g: 0,
      fiberPer100g: 0,
      carbsPer100g: 0,
      fatPer100g: 0,
      date,
      isWater: true,
    }
    return true
  }

  const totalProtein = computed(() =>
    todaysEntries.value.reduce((s, [, e]) => s + calcEntryNutrients(e).protein, 0),
  )
  const totalKcal = computed(() =>
    todaysEntries.value.reduce((s, [, e]) => s + (calcEntryNutrients(e).kcal ?? 0), 0),
  )
  const totalFiber = computed(() =>
    todaysEntries.value.reduce((s, [, e]) => s + (calcEntryNutrients(e).fiber ?? 0), 0),
  )
  const totalCarbs = computed(() =>
    todaysEntries.value.reduce((s, [, e]) => s + (calcEntryNutrients(e).carbs ?? 0), 0),
  )
  const totalFat = computed(() =>
    todaysEntries.value.reduce((s, [, e]) => s + (calcEntryNutrients(e).fat ?? 0), 0),
  )

  const editingEntry = computed(() => {
    if (!editingId.value) return null
    const e = store.value[currentDateString.value]?.[editingId.value]
    return e ? { id: editingId.value, ...e } : null
  })

  function saveEntry(data: FoodEntryDraft): boolean {
    const date = currentDateString.value
    const id = data.id ?? Date.now().toString()
    const amount = calcMathExpr(data.amountStr)
    if (!amount || amount <= 0) return false
    if (!store.value[date]) store.value[date] = {}
    store.value[date][id] = {
      name: data.name || 'Unnamed',
      amountEaten: amount,
      proteinPer100g: data.proteinPer100g,
      kcalPer100g: data.kcalPer100g,
      fiberPer100g: data.fiberPer100g,
      carbsPer100g: data.carbsPer100g,
      fatPer100g: data.fatPer100g,
      date,
      meal: data.meal,
    }
    return true
  }

  function deleteEntry(id: string) {
    delete store.value[currentDateString.value]?.[id]
    if (editingId.value === id) editingId.value = null
  }

  // REQ-30: consumed fraction of a group = logged member weight / batch weight, across all dates
  function getGroupConsumedPct(group: FoodGroup): number {
    const batchWeight = group.members.reduce((s, m) => s + m.amountEaten, 0)
    const logged = Object.values(store.value)
      .flatMap((d) => Object.values(d))
      .filter((e) => e.groupId === group.id)
      .reduce((s, e) => s + e.amountEaten, 0)
    return logged / batchWeight
  }

  // REQ-30: log a portion of a group as one entry per member, each scaled by pct
  function logPortion(group: FoodGroup, date: string, pct: number): void {
    if (!store.value[date]) store.value[date] = {}
    // Read back through the store so writes go through the reactive proxy.
    const day = store.value[date]
    // Ids are creation timestamps (see mealForEntry); offset by index to keep them unique.
    const now = Date.now()
    group.members.forEach((m, i) => {
      day[String(now + i)] = {
        ...m,
        amountEaten: m.amountEaten * pct,
        date,
        groupId: group.id,
        percentage: pct,
      }
    })
  }

  function getDayTotals(date: string) {
    const entries = Object.values(store.value[date] ?? {})
    return entries.reduce(
      (acc, e) => {
        const n = calcEntryNutrients(e)
        return {
          protein: acc.protein + n.protein,
          kcal: acc.kcal + (n.kcal ?? 0),
          fiber: acc.fiber + (n.fiber ?? 0),
          carbs: acc.carbs + (n.carbs ?? 0),
          fat: acc.fat + (n.fat ?? 0),
        }
      },
      { protein: 0, kcal: 0, fiber: 0, carbs: 0, fat: 0 },
    )
  }

  return {
    todaysEntries,
    allEntries,
    totalProtein,
    totalKcal,
    totalFiber,
    totalCarbs,
    totalFat,
    totalWater,
    getDayWater,
    recentWaters,
    saveWater,
    editingEntry,
    editingId,
    saveEntry,
    deleteEntry,
    getGroupConsumedPct,
    logPortion,
    getDayTotals,
  }
}
