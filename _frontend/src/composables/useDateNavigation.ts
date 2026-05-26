import { ref, computed } from 'vue'

const currentDate = ref(new Date())

export function useDateNavigation() {
  const currentDateString = computed<string>(() => {
    const d = currentDate.value
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  })

  const formattedDate = computed<string>(() => {
    const today = new Date()
    const selected = currentDate.value

    if (selected.toDateString() === today.toDateString()) return 'Today'

    const yesterday = new Date(today)
    yesterday.setDate(today.getDate() - 1)
    if (selected.toDateString() === yesterday.toDateString()) return 'Yesterday'

    const tomorrow = new Date(today)
    tomorrow.setDate(today.getDate() + 1)
    if (selected.toDateString() === tomorrow.toDateString()) return 'Tomorrow'

    return selected.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
  })

  const isToday = computed(() => currentDate.value.toDateString() === new Date().toDateString())

  function previousDay() {
    const d = new Date(currentDate.value)
    d.setDate(d.getDate() - 1)
    currentDate.value = d
  }

  function nextDay() {
    const d = new Date(currentDate.value)
    d.setDate(d.getDate() + 1)
    currentDate.value = d
  }

  function goToToday() {
    currentDate.value = new Date()
  }

  return { currentDateString, formattedDate, isToday, previousDay, nextDay, goToToday }
}
