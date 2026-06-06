import { computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { useDateNavigation } from './useDateNavigation'
import type { ExerciseEntry } from '@/types'

type Store = Record<string, Record<string, ExerciseEntry>>

const store = useLocalStorage<Store>('nutr-exercises', {})
const { currentDateString } = useDateNavigation()

export function useExerciseEntries() {
  const todaysExercises = computed<[string, ExerciseEntry][]>(() =>
    Object.entries(store.value[currentDateString.value] ?? {}),
  )

  const totalKcalBurned = computed(() =>
    todaysExercises.value.reduce((s, [, e]) => s + e.kcalBurned, 0),
  )

  function saveExercise(kcalBurned: number) {
    const date = currentDateString.value
    const id = Date.now().toString()
    if (!store.value[date]) store.value[date] = {}
    store.value[date][id] = { kcalBurned, date }
  }

  function deleteExercise(id: string) {
    delete store.value[currentDateString.value]?.[id]
  }

  function getDayKcalBurned(date: string): number {
    return Object.values(store.value[date] ?? {}).reduce((s, e) => s + e.kcalBurned, 0)
  }

  return { todaysExercises, totalKcalBurned, saveExercise, deleteExercise, getDayKcalBurned }
}
