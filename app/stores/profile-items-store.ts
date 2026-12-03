import type { CreateProfileItemInput, UpdateProfileItemInput } from "#shared/schemas/profile-item-schema"

export const useProfileItemsStore = defineStore("profile-items", () => {
  const { toast } = useUI()
  const items = ref<ProfileItem[]>([])
  const loading = ref(false)
  const widgetLoading = ref<Record<WidgetType, boolean>>({ GITHUB: false, YOUTUBE: false, SPOTIFY: false })
  const widgetError = ref<Record<WidgetType, boolean>>({ GITHUB: false, YOUTUBE: false, SPOTIFY: false })

  async function getItems() {
    loading.value = true

    try {
      const res = await $fetch<{ items: ProfileItem[] }>("/api/items", { method: "GET", credentials: "include" })
      items.value = res.items
      return res
    }
    catch (err: unknown) {
      const message = getErrorMessage(err, "Failed to get profile items")
      toast.error(message)
      console.error("getItems error:", err)
      throw err
    }
    finally {
      loading.value = false
    }
  }

  async function createItem(data: CreateProfileItemInput) {
    try {
      const res = await $fetch<{ newItem: ProfileItem }>("/api/items", { method: "POST", body: data, credentials: "include" })
      items.value.push(res.newItem)
      return res
    }
    catch (err: unknown) {
      const message = getErrorMessage(err, `Failed to create ${data.type.toLowerCase()} item`)
      toast.error(message)
      console.error("createItem error:", err)
      throw err
    }
  }

  async function updateItem(id: string, data: UpdateProfileItemInput) {
    const item = items.value.find(i => i.id === id)
    const snapshot = item ? { ...item } : null
    if (item) {
      Object.assign(item, data)
    }

    try {
      const res = await $fetch<{ updatedItem: ProfileItem }>(`/api/items/${id}`, { method: "PUT", body: data, credentials: "include" })
      const current = items.value.find(i => i.id === id)
      if (current && Object.entries(data).every(([key, value]) => toRaw((current as Record<string, unknown>)[key]) === toRaw(value))) {
        Object.assign(current, res.updatedItem)
      }
      return res
    }
    catch (err: unknown) {
      if (item && snapshot) {
        Object.assign(item, snapshot)
      }
      const message = getErrorMessage(err, "Failed to update profile item")
      toast.error(message)
      console.error("updateItem error:", err)
      throw err
    }
  }

  async function deleteItem(id: string) {
    try {
      await $fetch(`/api/items/${id}`, { method: "DELETE", credentials: "include" })
      items.value = items.value.filter(item => item.id !== id)
    }
    catch (err: unknown) {
      const message = getErrorMessage(err, "Failed to delete profile item")
      toast.error(message)
      console.error("deleteItem error:", err)
      throw err
    }
  }

  async function getWidgetData(platform: WidgetType, handle: string) {
    widgetLoading.value[platform] = true
    widgetError.value[platform] = false

    try {
      const res = await $fetch<{ data: any }>(`/api/widgets/${platform.toLowerCase()}`, { method: "GET", query: { handle } })
      return res
    }
    catch (err: unknown) {
      const message = getErrorMessage(err, `Failed to fetch data for ${platform}"`)
      toast.error(message)
      console.error(`getWidgetData(${platform}) error:`, err)
      widgetError.value[platform] = true
      throw err
    }
    finally {
      widgetLoading.value[platform] = false
    }
  }

  async function searchGeocode(q: string) {
    try {
      const res = await $fetch<{ results: { label: string, lat: number, lng: number }[] }>("/api/geocode", { query: { q }, credentials: "include" })
      return res
    }
    catch (err: unknown) {
      const message = getErrorMessage(err, "Failed to search places")
      toast.error(message)
      console.error("searchGeocode error:", err)
      throw err
    }
  }

  return {
    items,
    loading,
    widgetLoading,
    widgetError,
    getItems,
    createItem,
    updateItem,
    deleteItem,
    getWidgetData,
    searchGeocode,
  }
})
