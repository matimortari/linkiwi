<template>
  <div class="flex flex-col gap-4 rounded-2xl border bg-card p-4 md:p-8">
    <h4>
      Appearance
    </h4>

    <div class="flex items-center gap-2 px-1 md:mx-4 md:gap-4 md:px-0">
      <div class="scroll-area flex min-w-0 flex-1 gap-1 rounded-full border p-1 max-md:overflow-visible md:overflow-x-auto">
        <button
          v-for="t in APPEARANCE_TABS" :key="t.value"
          type="button" class="group/tooltip relative navigation-group flex-1 justify-center rounded-full p-2 text-sm font-semibold whitespace-nowrap transition-colors"
          :class="activeTab === t.value ? 'bg-primary text-neutral-100' : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'" :aria-expanded="openTooltipKey === t.value"
          :aria-label="t.label" @click="handleTabClick(t.value, $event)"
        >
          <icon :name="t.icon" size="20" />
          <span class="max-md:hidden">{{ t.label }}</span>
          <span class="card pointer-events-none absolute top-full right-0 z-10 -mt-1 w-max p-1! text-xs! font-normal transition-opacity group-hover/tooltip:opacity-100 md:hidden" :class="openTooltipKey === t.value ? 'opacity-100' : 'opacity-0'">{{ t.label }}</span>
        </button>
      </div>

      <button type="button" class="btn-primary shrink-0" @click="handleUpdatePreferences">
        <icon :name="saveAction.icon.value" size="20" />
        <span>Save</span>
      </button>
    </div>

    <AppearanceTabs v-model:preferences="preferences" v-model:active-tab="activeTab" />
  </div>
</template>

<script setup lang="ts">
const userStore = useUserStore()
const { user } = storeToRefs(userStore)
const activeTab = ref("base")
const preferences = ref<UserPreferences>({ ...DEFAULT_PREFERENCES })
const localPreferences = useState<UserPreferences | null>("localPreferences", () => null)
const saveAction = useActionIcon("mdi:content-save-check")
const openTooltipKey = ref<string | null>(null)
const openTooltipEl = ref<HTMLElement | null>(null)
useClickOutside(openTooltipEl, () => {
  openTooltipKey.value = null
  openTooltipEl.value = null
}, { escapeKey: true })

function toggleTooltip(key: string, event: MouseEvent) {
  if (openTooltipKey.value === key) {
    openTooltipKey.value = null
    openTooltipEl.value = null
    return
  }

  openTooltipKey.value = key
  openTooltipEl.value = event.currentTarget as HTMLElement
}

function handleTabClick(value: string, event: MouseEvent) {
  activeTab.value = value
  if (import.meta.client && globalThis.matchMedia("(max-width: 639px)").matches) {
    event.stopPropagation()
    toggleTooltip(value, event)
  }
  else {
    openTooltipKey.value = null
    openTooltipEl.value = null
  }
}

async function handleUpdatePreferences() {
  const nextPreferences = { ...preferences.value }
  await userStore.updatePreferences(nextPreferences)
  preferences.value = { ...nextPreferences }
  localPreferences.value = { ...nextPreferences }
  saveAction.triggerSuccess()
}

// Watch for changes in user preferences and update local state accordingly
watch(() => user.value?.preferences, (newPrefs) => {
  if (newPrefs) {
    preferences.value = { ...newPrefs }
  }
}, { immediate: true, deep: true })

// Sync local changes to parent's localPreferences for live preview
watch(preferences, (newPrefs) => {
  if (JSON.stringify(newPrefs) !== JSON.stringify(localPreferences.value)) {
    localPreferences.value = { ...newPrefs }
  }
}, { deep: true })

// Pick up drafts coming from elsewhere (e.g. theme selection) so Save persists them
watch(localPreferences, (draft) => {
  if (draft && JSON.stringify(draft) !== JSON.stringify(preferences.value)) {
    preferences.value = { ...draft }
  }
}, { deep: true })

// Drop any unsaved draft when entering/leaving the page
localPreferences.value = null
onBeforeUnmount(() => localPreferences.value = null)
</script>
