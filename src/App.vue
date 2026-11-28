<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useProfile } from '@/composables/useProfile'
import { useSupabase } from '@/composables/useSupabase'
import { useSupabaseSync } from '@/composables/useSupabaseSync'
import OnboardingView from '@/views/OnboardingView.vue'
import LogView from '@/views/LogView.vue'
import DashboardView from '@/views/DashboardView.vue'
import ProfileView from '@/views/ProfileView.vue'
import IcnLog from '~icons/lucide/square-plus'
import IcnProgress from '~icons/lucide/chart-bar'
import IcnProfile from '~icons/lucide/user'
import IcnRefresh from '~icons/lucide/refresh-cw'

const { hasProfile } = useProfile()
const { isConfigured } = useSupabase()
type Tab = 'log' | 'progress' | 'profile'
const activeTab = ref<Tab>('log')
const tabs = [
  { key: 'log', label: 'Log', icon: IcnLog },
  { key: 'progress', label: 'Progress', icon: IcnProgress },
  { key: 'profile', label: 'Profile', icon: IcnProfile },
] as const

const { startWatching, flushAndPull, syncStatus } = useSupabaseSync()
onMounted(() => {
  startWatching()
  if (isConfigured.value) flushAndPull()
})
</script>

<template>
  <div class="mx-auto max-w-[600px] h-dvh flex flex-col bg-background select-none overflow-hidden">
    <OnboardingView v-if="!hasProfile" />
    <template v-else>
      <div class="flex-1 overflow-hidden relative">
        <div
          v-show="activeTab === 'log'"
          class="absolute inset-0 flex flex-col overflow-hidden"
        >
          <LogView />
        </div>
        <div
          v-show="activeTab === 'progress'"
          class="absolute inset-0 overflow-y-auto overscroll-none"
        >
          <DashboardView />
        </div>
        <div
          v-show="activeTab === 'profile'"
          class="absolute inset-0 overflow-y-auto overscroll-none"
        >
          <ProfileView />
        </div>

        <button
          v-if="isConfigured"
          class="absolute top-3 right-3 z-50 flex size-8 items-center justify-center rounded-md transition-colors duration-100 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          :class="{
            'text-muted-foreground hover:text-foreground': syncStatus !== 'syncing' && syncStatus !== 'error',
            'text-primary': syncStatus === 'syncing',
            'text-destructive': syncStatus === 'error',
          }"
          aria-label="Sync"
          @click="flushAndPull"
        >
          <IcnRefresh class="size-3.5" :class="syncStatus === 'syncing' && 'animate-spin'" />
        </button>
      </div>

      <nav
        class="flex gap-1 border-t border-border bg-background px-2 pt-1.5 shrink-0"
        style="padding-bottom: max(0.375rem, env(safe-area-inset-bottom))"
      >
        <button
          v-for="t in tabs"
          :key="t.key"
          class="flex-1 flex flex-col items-center justify-center gap-1 rounded-md py-1.5 transition-colors duration-100 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          :class="activeTab === t.key ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'"
          :aria-current="activeTab === t.key ? 'page' : undefined"
          @click="activeTab = t.key"
        >
          <component :is="t.icon" class="size-5" />
          <span class="text-[11px] font-medium">{{ t.label }}</span>
        </button>
      </nav>
    </template>
  </div>
</template>
