import { computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = useLocalStorage<string>('nutr-supabase-url', '')
const supabaseAnonKey = useLocalStorage<string>('nutr-supabase-anon-key', '')
const deviceId = useLocalStorage<string>('nutr-device-id', () => crypto.randomUUID())

let _client: SupabaseClient | null = null
let _builtUrl = ''
let _builtKey = ''

const isConfigured = computed(() => supabaseUrl.value.trim() !== '' && supabaseAnonKey.value.trim() !== '')

function getClient(): SupabaseClient | null {
  if (!isConfigured.value) return null
  const url = supabaseUrl.value.trim()
  const key = supabaseAnonKey.value.trim()
  if (_client && _builtUrl === url && _builtKey === key) return _client
  _client = createClient(url, key)
  _builtUrl = url
  _builtKey = key
  return _client
}

export function useSupabase() {
  return { supabaseUrl, supabaseAnonKey, deviceId, isConfigured, getClient }
}
