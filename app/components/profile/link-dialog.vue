<template>
  <Dialog :is-open="dialog.isOpen('link')" :title="isUpdateMode ? 'Edit Link' : 'Add Link'" @update:is-open="emit('close')">
    <form class="flex flex-col gap-4" @submit.prevent="handleSubmit">
      <div class="flex max-w-md flex-col gap-2">
        <label for="title" class="text-sm font-medium">Title</label>
        <input id="title" v-model="form.title" type="text" placeholder="Enter link title">
      </div>

      <div class="flex max-w-md flex-col gap-2">
        <label for="url" class="text-sm font-medium">URL</label>
        <input id="url" v-model="form.url" type="url" placeholder="https://example.com">
      </div>

      <div class="flex flex-col gap-2">
        <span class="text-sm font-medium">Image</span>
        <div class="flex items-center gap-2">
          <img v-if="selectedAsset" :src="selectedAsset.url" alt="Selected link" class="size-14 shrink-0 rounded-lg object-cover">
          <div v-else class="flex size-14 shrink-0 items-center justify-center rounded-lg bg-muted">
            <icon name="mdi:image-off-outline" size="20" class="text-caption" />
          </div>
          <p class="text-caption">
            {{ selectedAsset ? "Selected image." : "No image selected." }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button type="button" class="btn-ghost" :disabled="!showAssetPicker && !userStore.assets.length" @click="toggleAssetPicker">
            <icon :name="showAssetPicker ? 'mdi:close' : 'mdi:image-multiple-outline'" size="20" />
            <span>{{ showAssetPicker ? "Close Library" : "Pick from Library" }}</span>
          </button>
          <button v-if="selectedAsset" type="button" class="btn-ghost" @click="removeAsset">
            <icon name="mdi:image-remove-outline" size="20" />
            <span>Clear</span>
          </button>
        </div>

        <div v-if="showAssetPicker" class="scroll-area flex max-h-40 flex-wrap gap-2 overflow-y-auto pr-1">
          <Loading v-if="userStore.loading && !userStore.assets.length" />
          <Empty v-else-if="!userStore.assets.length" message="No images uploaded yet." icon-name="mdi:image-off-outline" />
          <button
            v-for="asset in userStore.assets" :key="asset.id"
            type="button" class="group relative size-14 shrink-0 overflow-hidden rounded-lg border-2 transition-all"
            :class="selectedAsset?.id === asset.id ? 'border-primary' : 'border-transparent hover:border-muted-foreground'"
            @click="selectAsset(asset)"
          >
            <img :src="asset.url" :alt="asset.label ?? 'Asset'" class="size-full object-cover">
            <div v-if="selectedAsset?.id === asset.id" class="absolute inset-0 flex items-center justify-center bg-primary/30">
              <icon name="mdi:check" size="15" class="text-primary-foreground" />
            </div>
          </button>
        </div>
      </div>

      <footer class="flex flex-row items-center justify-end">
        <div class="navigation-group">
          <button type="button" class="btn-ghost" @click="handleCancel">
            Cancel
          </button>
          <button type="submit" class="btn-success">
            Confirm
          </button>
        </div>
      </footer>
    </form>
  </Dialog>
</template>

<script setup lang="ts">
const emit = defineEmits<{ close: [] }>()

const profileItemsStore = useProfileItemsStore()
const userStore = useUserStore()
const { dialog } = useUI()
const form = ref({ title: "", url: "" })
const selectedAsset = ref<{ id: string, url: string } | null>(null)
const showAssetPicker = ref(false)
const editingLinkId = ref<string | null>(null)
const isUpdateMode = computed(() => !!editingLinkId.value)

function buildLinkPayload() {
  return {
    label: form.value.title,
    url: form.value.url,
    assetId: selectedAsset.value?.id ?? null,
  }
}

function toggleAssetPicker() {
  if (!showAssetPicker.value && !userStore.assets.length) {
    return
  }
  showAssetPicker.value = !showAssetPicker.value
}

function selectAsset(asset: { id: string, url: string }) {
  selectedAsset.value = { id: asset.id, url: asset.url }
  showAssetPicker.value = false
}

function removeAsset() {
  selectedAsset.value = null
  showAssetPicker.value = false
}

async function handleSubmit() {
  if (!form.value.title || !form.value.url) {
    return
  }

  const link = buildLinkPayload()

  if (isUpdateMode.value && editingLinkId.value) {
    await profileItemsStore.updateItem(editingLinkId.value, { link })
  }
  else {
    await profileItemsStore.createItem({
      type: "LINK",
      isPinned: false,
      isVisible: true,
      link,
    })
  }
  handleCancel()
}

function handleCancel() {
  resetForm()
  emit("close")
}

function resetForm() {
  editingLinkId.value = null
  form.value.title = ""
  form.value.url = ""
  selectedAsset.value = null
  showAssetPicker.value = false
}

// Load assets and populate form when the dialog opens
watch([() => dialog.isOpen("link"), () => dialog.data("link")], async ([open, item]) => {
  if (!open) {
    return
  }

  if (!userStore.assets.length) {
    await userStore.getAssets()
  }

  if (item?.link) {
    editingLinkId.value = item.id
    form.value.title = item.link.label
    form.value.url = item.link.url
    selectedAsset.value = item.link.assetId && item.link.imageUrl ? { id: item.link.assetId, url: item.link.imageUrl } : null
    showAssetPicker.value = false
  }
  else {
    resetForm()
  }
}, { immediate: true })

// Hide asset picker when there are no assets
watch(() => userStore.assets.length, (length) => {
  if (!length) {
    showAssetPicker.value = false
  }
})
</script>
