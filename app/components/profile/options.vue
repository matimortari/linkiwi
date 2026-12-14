<template>
  <div class="flex flex-col gap-4 rounded-2xl border bg-card p-4 md:p-8">
    <h4>
      Profile Options
    </h4>

    <div class="card flex flex-col gap-4 md:mx-4">
      <div class="flex flex-col items-start justify-between gap-2 md:flex-row md:items-center">
        <div class="flex flex-col gap-1">
          <span class="text-sm font-medium">Guestbook</span>
          <p class="text-caption">
            Allow visitors to leave comments on your profile.
          </p>
        </div>

        <div class="navigation-group self-end md:self-auto">
          <label class="inline-flex cursor-pointer items-center gap-2">
            <input
              id="enableGuestbook" v-model="guestbookEnabled"
              type="checkbox" class="peer hidden"
              @change="handleSaveGuestbook"
            >
            <span class="relative h-5 w-9 shrink-0 rounded-full bg-muted transition-colors peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/50 after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-[#f9fafb] after:shadow-sm after:transition-transform peer-checked:after:translate-x-4" />
            <span class="text-xs font-medium">{{ guestbookEnabled ? "Enabled" : "Disabled" }}</span>
          </label>
        </div>
      </div>

      <template v-if="guestbookEnabled">
        <p v-if="!comments.length" class="text-caption">
          No comments yet.
        </p>
        <div v-else class="scroll-area flex max-h-56 flex-col gap-2 overflow-y-auto pr-1">
          <div v-for="comment in comments" :key="comment.id" class="rounded-lg border bg-card p-2">
            <div class="flex items-start justify-between gap-2">
              <div class="navigation-group min-w-0">
                <p class="text-sm font-semibold">
                  {{ comment.name }}
                </p>
                <span v-if="comment.email" class="text-xs text-muted-foreground">({{ comment.email }})</span>
              </div>
              <div class="navigation-group shrink-0">
                <span class="text-caption">{{ formatDate(new Date(comment.createdAt)) }}</span>
                <button type="button" class="btn-ghost p-0!" aria-label="Delete comment" @click="handleDeleteComment(comment.id)">
                  <icon name="mdi:remove-circle-outline" size="20" class="text-caption-danger" />
                </button>
              </div>
            </div>
            <p class="mt-1 text-sm text-muted-foreground">
              {{ comment.message }}
            </p>
          </div>
        </div>
      </template>
    </div>

    <div class="card flex flex-col gap-4 md:mx-4">
      <button type="button" class="flex w-full items-center justify-between text-left" @click="assetsOpen = !assetsOpen">
        <div class="flex flex-col gap-1">
          <span class="text-sm font-medium">Asset Manager</span>
          <p class="text-caption">
            Images you've uploaded. Used for banners, links and photo grids.
          </p>
        </div>
        <icon :name="assetsOpen ? 'mdi:chevron-up' : 'mdi:chevron-down'" size="20" class="shrink-0 text-muted-foreground" />
      </button>

      <template v-if="assetsOpen">
        <div class="flex items-center justify-between gap-2">
          <label class="btn-ghost cursor-pointer">
            <icon name="mdi:upload" size="20" />
            <span>Upload</span>
            <input
              type="file" class="hidden"
              accept="image/jpeg,image/png,image/webp,image/gif" multiple
              @change="handleAssetUpload"
            >
          </label>
        </div>

        <Loading v-if="userStore.loading" />
        <Empty v-else-if="!userStore.assets.length" message="No images uploaded yet." icon-name="mdi:image-off-outline" />

        <div v-else class="scroll-area grid max-h-72 grid-cols-3 gap-1 overflow-y-auto pr-1 md:grid-cols-6 md:gap-2">
          <div v-for="asset in userStore.assets" :key="asset.id" class="flex flex-col items-center gap-2">
            <div class="group relative aspect-square w-[90%] overflow-hidden rounded-xl border">
              <img :src="asset.url" :alt="asset.label ?? 'Asset'" class="size-full object-cover">
              <button type="button" class="media-overlay" aria-label="Delete asset" @click="handleAssetDelete(asset.id, $event)">
                <span class="media-chip text-danger">
                  <icon name="mdi:trash-can-outline" size="20" />
                </span>
              </button>
            </div>
            <span v-if="asset.label" class="w-full truncate text-center text-xs text-muted-foreground">{{ asset.label }}</span>
          </div>
        </div>

        <p class="text-caption">
          JPEG, PNG, WebP or GIF · max 5 MB per file
        </p>
      </template>
    </div>

    <div class="card flex flex-col gap-4 border-danger/30 md:mx-4">
      <button type="button" class="flex w-full items-center justify-between text-left" @click="dangerOpen = !dangerOpen">
        <div class="flex flex-col gap-1">
          <span class="text-sm font-medium text-danger-foreground">Danger Zone</span>
          <p class="text-caption">
            These actions cannot be undone. Proceed with caution.
          </p>
        </div>
        <icon :name="dangerOpen ? 'mdi:chevron-up' : 'mdi:chevron-down'" size="20" class="shrink-0 text-muted-foreground" />
      </button>

      <template v-if="dangerOpen">
        <div class="flex flex-col items-start justify-between gap-2 border-t pt-4 md:flex-row md:items-center">
          <div class="flex flex-col gap-1">
            <span class="text-sm font-medium">Reset Appearance</span>
            <p class="text-caption">
              Revert all appearance settings to the default values.
            </p>
          </div>
          <button type="button" class="btn-warning self-end md:self-auto" @click="handleResetAppearance">
            <icon name="mdi:restore" size="20" />
            <span>Reset</span>
          </button>
        </div>

        <div class="flex flex-col items-start justify-between gap-2 border-t pt-4 md:flex-row md:items-center">
          <div class="flex flex-col gap-1">
            <span class="text-sm font-medium">Delete Analytics</span>
            <p class="text-caption">
              Permanently remove all page view and click records.
            </p>
          </div>
          <button type="button" class="btn-danger self-end md:self-auto" @click="handleDeleteAnalytics">
            <icon name="mdi:trash-can-outline" size="20" />
            <span>Delete</span>
          </button>
        </div>

        <div class="flex flex-col items-start justify-between gap-2 border-t pt-4 md:flex-row md:items-center">
          <div class="flex flex-col gap-1">
            <span class="text-sm font-medium">Delete Account</span>
            <p class="text-caption">
              Permanently delete your account and all associated data.
            </p>
          </div>
          <button type="button" class="btn-danger self-end md:self-auto" @click="handleDeleteAccount">
            <icon name="mdi:user-remove" size="20" />
            <span>Delete</span>
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
const userStore = useUserStore()
const profileItemsStore = useProfileItemsStore()
const analyticsStore = useAnalyticsStore()
const { clear } = useUserSession()
const { confirm } = useUI()
const localPreferences = useState<UserPreferences | null>("localPreferences", () => null)
const { preferences } = storeToRefs(userStore)
const { comments } = storeToRefs(analyticsStore)
const assetsOpen = ref(false)
const dangerOpen = ref(false)
const guestbookEnabled = ref(preferences.value?.enableGuestbook ?? false)
const guestbookAction = useActionIcon("mdi:content-save-check")
const revealedAsset = ref<HTMLElement | null>(null)
useClickOutside(revealedAsset, hideRevealedAsset, { escapeKey: true })

function hideRevealedAsset() {
  revealedAsset.value?.classList.remove("is-revealed")
  revealedAsset.value = null
}

async function handleSaveGuestbook() {
  await userStore.updatePreferences({ enableGuestbook: guestbookEnabled.value })
  guestbookAction.triggerSuccess()
}

async function handleDeleteComment(id: string) {
  if (!await confirm({ title: "Delete Comment", message: "Are you sure you want to delete this comment?", confirmLabel: "Delete", variant: "danger" })) {
    return
  }

  await analyticsStore.deleteComment(id)
}

async function handleAssetUpload(e: Event) {
  const files = (e.target as HTMLInputElement).files
  if (!files?.length) {
    return
  }

  await Promise.all(Array.from(files).map(file => userStore.uploadAsset(file)))
  ;(e.target as HTMLInputElement).value = ""
}

async function handleAssetDelete(id: string, event: MouseEvent) {
  const tile = (event.currentTarget as HTMLElement).parentElement!
  if (!globalThis.matchMedia("(hover: hover)").matches && revealedAsset.value !== tile) {
    hideRevealedAsset()
    tile.classList.add("is-revealed")
    revealedAsset.value = tile
    return
  }

  if (!await confirm({ title: "Delete Image", message: "Are you sure you want to delete this image? It will be removed from any photo grids, links, or banners using it.", confirmLabel: "Delete", variant: "danger" })) {
    return
  }
  await userStore.deleteAsset(id)
  await profileItemsStore.getItems()
}

async function handleResetAppearance() {
  if (!await confirm({ title: "Reset Appearance", message: "Are you sure you want to reset all appearance settings to default?", confirmLabel: "Reset", variant: "warning" })) {
    return
  }

  const defaults = { ...DEFAULT_PREFERENCES }
  await userStore.updatePreferences(defaults)
  localPreferences.value = { ...defaults }
}

async function handleDeleteAnalytics() {
  if (!await confirm({ title: "Delete Analytics", message: "Are you sure you want to delete all analytics data? This action cannot be undone.", confirmLabel: "Delete", variant: "danger" })) {
    return
  }

  await analyticsStore.deleteAnalytics()
}

async function handleDeleteAccount() {
  if (!await confirm({ title: "Delete Account", message: "Are you sure you want to delete your account? This action cannot be undone.", confirmLabel: "Delete", variant: "danger" })) {
    return
  }

  await userStore.deleteUser()
  await clear()
  await navigateTo("/", { replace: true })
}

onMounted(async () => {
  await analyticsStore.getComments()
  if (!userStore.assets.length) {
    await userStore.getAssets()
  }
})

// Keep guestbook toggle in sync with user preferences
watch(() => preferences.value?.enableGuestbook, (val) => {
  if (val !== undefined) {
    guestbookEnabled.value = val ?? false
  }
})
</script>
