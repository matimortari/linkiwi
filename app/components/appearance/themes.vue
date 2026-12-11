<template>
  <div class="flex flex-col gap-4 rounded-2xl border bg-card p-4 md:p-8">
    <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <h4>
        Themes
      </h4>

      <button type="button" class="btn-primary self-end" :disabled="!hasPendingChanges" @click="handleSaveTheme">
        <icon :name="saveAction.icon.value" size="20" />
        <span>Apply</span>
      </button>
    </div>

    <div class="scroll-area mx-1 grid max-h-128 grid-cols-2 gap-2 overflow-auto p-1 md:mx-4 md:grid-cols-3 md:gap-4 xl:grid-cols-4">
      <div v-for="(theme, index) in THEMES" :key="theme.title" class="flex flex-col items-center gap-2">
        <button
          type="button" tabindex="0"
          :aria-label="`Select ${theme.title} theme`" :aria-pressed="selectedTheme === theme.title"
          class="relative flex aspect-3/4 w-full flex-col items-center gap-4 overflow-hidden rounded-2xl border p-4 transition-all"
          :class="selectedTheme === theme.title ? 'border-primary ring-2 ring-primary/40 ring-offset-2 ring-offset-background' : 'hover:-translate-y-0.5 hover:border-muted-foreground hover:shadow-md'"
          :style="themeStyles[index]?.backgroundStyle.value ?? {}" @click="selectTheme(theme.title)"
        >
          <span
            class="mt-1 size-10 shrink-0 border-2"
            :style="{ backgroundColor: theme.preferences.iconBackgroundColor, borderColor: theme.preferences.profilePictureBorderColor, borderRadius: theme.preferences.profilePictureRadius }"
          />

          <span class="h-1.5 w-14 shrink-0 rounded-full" :style="{ backgroundColor: theme.preferences.slugTextColor }" />

          <div class="navigation-group">
            <span v-for="i in 3" :key="i" class="size-8 rounded-full" :style="themeStyles[index]?.iconStyle(false) ?? {}" />
          </div>

          <div class="flex w-full flex-col gap-2">
            <span v-for="i in 4" :key="i" class="h-7 w-full" :style="themeStyles[index]?.linkStyle(false) ?? {}" />
          </div>

          <transition
            enter-active-class="transition duration-(--duration-base) ease-(--ease-emphasized)" enter-from-class="scale-50 opacity-0"
            leave-active-class="transition duration-(--duration-fast) ease-(--ease-standard)" leave-to-class="scale-50 opacity-0"
          >
            <span v-if="selectedTheme === theme.title" class="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-primary text-(--neutral-100)">
              <icon name="mdi:check" size="15" />
            </span>
          </transition>
        </button>

        <span class="w-full truncate text-center text-xs font-medium" :class="selectedTheme === theme.title ? 'text-foreground' : 'text-muted-foreground'">{{ theme.title }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const userStore = useUserStore()
const { user } = storeToRefs(userStore)
const preferences = computed(() => user.value?.preferences ?? DEFAULT_PREFERENCES)
const localPreferences = useState<UserPreferences | null>("localPreferences", () => null)
const saveAction = useActionIcon("mdi:content-save-check")
const savedThemeTitle = computed(() => THEMES.find(theme => Object.entries(theme.preferences).every(([key, value]) => preferences.value[key as keyof UserPreferences] === value))?.title ?? "")
const selectedTheme = ref(savedThemeTitle.value)
const hasPendingChanges = computed(() => selectedTheme.value !== savedThemeTitle.value)
const themeStyles = THEMES.map(theme => useDynamicStyles(ref(theme.preferences)))

function selectTheme(title: string) {
  selectedTheme.value = title
  const theme = THEMES.find(t => t.title === title)
  if (theme) {
    localPreferences.value = { ...(localPreferences.value ?? preferences.value), ...theme.preferences }
  }
}

async function handleSaveTheme() {
  const theme = THEMES.find(t => t.title === selectedTheme.value)
  if (!theme) {
    return
  }

  const nextPreferences = { ...(localPreferences.value ?? preferences.value), ...theme.preferences }
  await userStore.updatePreferences(nextPreferences)
  localPreferences.value = { ...nextPreferences }
  saveAction.triggerSuccess()
}

// Select the theme that matches current preferences
watch(savedThemeTitle, title => selectedTheme.value = title)
</script>
