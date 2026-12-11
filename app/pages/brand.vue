<template>
  <h1>
    Brand Resources
  </h1>
  <p class="text-caption max-w-xl">
    Official LinKiwi logos, symbols, and color palette.
  </p>

  <div class="space-y-2">
    <h2 id="symbols">
      Symbols
    </h2>

    <div class="grid gap-2 md:grid-cols-3">
      <div v-for="(asset, index) in SYMBOLS" :key="asset.name" class="flex flex-col gap-1">
        <div class="group relative flex h-40 items-center justify-center overflow-hidden rounded-lg border" :class="asset.bgClass">
          <img :src="asset.image" :alt="asset.name" class="h-24 w-auto object-contain">
          <button type="button" class="media-overlay" :aria-label="`Download ${asset.name}`" @click="handleDownloadImage(asset, index, symbolActions, $event)">
            <span class="media-chip">
              <span>Download</span>
              <icon :name="symbolActions[index]!.icon.value" size="20" />
            </span>
          </button>
        </div>
        <span class="text-caption">{{ asset.name }}</span>
      </div>
    </div>
  </div>

  <div class="space-y-2">
    <h2 id="wordmarks">
      Wordmarks
    </h2>

    <div class="grid gap-2 md:grid-cols-2">
      <div v-for="(asset, index) in WORDMARKS" :key="asset.name" class="flex flex-col gap-1">
        <div class="group relative flex h-40 items-center justify-center overflow-hidden rounded-lg border" :class="asset.bgClass">
          <img :src="asset.image" :alt="asset.name" class="h-12 w-auto object-contain">
          <button type="button" class="media-overlay" :aria-label="`Download ${asset.name}`" @click="handleDownloadImage(asset, index, wordmarkActions, $event)">
            <span class="media-chip">
              <span>Download</span>
              <icon :name="wordmarkActions[index]!.icon.value" size="20" />
            </span>
          </button>
        </div>
        <span class="text-caption">{{ asset.name }}</span>
      </div>
    </div>
  </div>

  <div class="space-y-2">
    <h2 id="colors">
      Colors
    </h2>

    <div class="space-y-2">
      <h3 id="brand-colors">
        Brand Colors
      </h3>

      <div class="grid grid-cols-2 gap-2">
        <div v-for="(color, index) in BRAND_COLORS" :key="color.name" class="flex flex-col gap-1">
          <div class="group relative h-40 overflow-hidden rounded-lg border md:h-48" :style="{ backgroundColor: `var(${color.var})` }">
            <button type="button" class="media-overlay" :aria-label="`Copy ${color.value}`" @click="handleCopyColor(color.value, index, brandActions, $event)">
              <span class="media-chip font-mono">
                <span>{{ color.value }}</span>
                <icon :name="brandActions[index]!.icon.value" size="15" />
              </span>
            </button>
          </div>
          <span class="text-caption">{{ color.name }}</span>
        </div>
      </div>
    </div>

    <div class="space-y-2">
      <h3 id="neutral-colors">
        Neutral Colors
      </h3>

      <div class="grid grid-cols-3 gap-2">
        <div v-for="(color, index) in NEUTRAL_SCALE" :key="color.name" class="flex flex-col gap-1">
          <div class="group relative h-28 overflow-hidden rounded-lg border md:h-32" :style="{ backgroundColor: `var(${color.var})` }">
            <button type="button" class="media-overlay" :aria-label="`Copy ${color.value}`" @click="handleCopyColor(color.value, index, neutralActions, $event)">
              <span class="media-chip font-mono">
                <span>{{ color.value }}</span>
                <icon :name="neutralActions[index]!.icon.value" size="15" />
              </span>
            </button>
          </div>
          <span class="text-caption">{{ color.name }}</span>
        </div>
      </div>
    </div>

    <div class="space-y-2">
      <h3 id="status-colors">
        Status Colors
      </h3>

      <div class="grid grid-cols-2 gap-2 md:grid-cols-4">
        <div v-for="(color, index) in STATUS_COLORS" :key="color.name" class="flex flex-col gap-1">
          <div class="group relative aspect-square overflow-hidden rounded-lg border" :style="{ backgroundColor: `var(${color.var})` }">
            <button type="button" class="media-overlay" :aria-label="`Copy ${color.value}`" @click="handleCopyColor(color.value, index, statusActions, $event)">
              <span class="media-chip font-mono">
                <span>{{ color.value }}</span>
                <icon :name="statusActions[index]!.icon.value" size="15" />
              </span>
            </button>
          </div>
          <span class="text-caption">{{ color.name }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { public: { baseURL } } = useRuntimeConfig()
const symbolActions = SYMBOLS.map(() => useActionIcon("mdi:download"))
const wordmarkActions = WORDMARKS.map(() => useActionIcon("mdi:download"))
const neutralActions = NEUTRAL_SCALE.map(() => useActionIcon("mdi:content-copy"))
const brandActions = BRAND_COLORS.map(() => useActionIcon("mdi:content-copy"))
const statusActions = STATUS_COLORS.map(() => useActionIcon("mdi:content-copy"))
const revealedEl = ref<HTMLElement | null>(null)
useClickOutside(revealedEl, () => {
  revealedEl.value?.classList.remove("is-revealed")
  revealedEl.value = null
}, { escapeKey: true })

function revealOrAct(event: MouseEvent, action: () => void) {
  const group = (event.currentTarget as HTMLElement).closest(".group") as HTMLElement
  if (!globalThis.matchMedia("(hover: hover)").matches && revealedEl.value !== group) {
    revealedEl.value?.classList.remove("is-revealed")
    group.classList.add("is-revealed")
    revealedEl.value = group
    return
  }
  action()
}

function handleDownloadImage(logo: { name: string, image: string }, index: number, actions: any[], event: MouseEvent) {
  if (!actions[index]) {
    return
  }

  revealOrAct(event, () => {
    const a = document.createElement("a")
    a.href = logo.image
    a.download = logo.name.replace(/\s+/g, "-").toLowerCase()
    a.click()
    actions[index].triggerSuccess()
  })
}

function handleCopyColor(hex: string, index: number, actions: any[], event: MouseEvent) {
  if (!actions[index]) {
    return
  }

  revealOrAct(event, () => actions[index].triggerCopy(hex))
}

useHead({
  title: "Brand Resources",
  link: [{ rel: "canonical", href: `${baseURL}/brand` }],
  meta: [{ name: "description", content: "LinKiwi brand assets, resources and color specifications." }],
})

definePageMeta({ layout: "content" })
</script>
