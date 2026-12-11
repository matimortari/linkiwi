<template>
  <div class="flex flex-col gap-4 rounded-2xl border bg-card p-4 md:p-8">
    <h4>
      Analytics
    </h4>

    <div class="flex flex-col gap-2 md:flex-row md:flex-wrap md:items-end">
      <div class="flex flex-row flex-wrap items-end gap-2">
        <div class="flex flex-col gap-1">
          <label for="analytics-date-from" class="text-caption">Date: From</label>
          <input
            id="analytics-date-from" v-model="fromDisplay"
            v-maska="'####/##/##'" type="text"
            placeholder="yyyy/mm/dd" class="max-w-32 text-sm md:max-w-44"
            :class="{ 'border-danger!': fromDisplay && !dateFrom }" @blur="fromDisplay = commitDate(fromDisplay, 'dateFrom')"
          >
        </div>

        <div class="flex flex-col gap-1">
          <label for="analytics-date-to" class="text-caption">Date: To</label>
          <input
            id="analytics-date-to" v-model="toDisplay"
            v-maska="'####/##/##'" type="text"
            placeholder="yyyy/mm/dd" class="max-w-32 text-sm md:max-w-44"
            :class="{ 'border-danger!': toDisplay && !dateTo }" @blur="toDisplay = commitDate(toDisplay, 'dateTo')"
          >
        </div>

        <div class="flex flex-col gap-1">
          <label for="analytics-date-preset" class="text-caption">Quick range</label>
          <div class="relative">
            <select id="analytics-date-preset" v-model="activePreset" class="cursor-pointer pr-8 text-sm" @change="onPresetChange(activePreset)">
              <option v-for="option in presetOptions" :key="option.value || 'custom'" :value="option.value">
                {{ option.label }}
              </option>
            </select>
            <icon name="mdi:chevron-down" size="15" class="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>
      </div>

      <div class="navigation-group">
        <button type="button" class="btn-primary" @click="handleApplyFilter">
          <icon name="mdi:filter-outline" size="20" />
          <span>Apply</span>
        </button>
        <button type="button" class="btn-ghost" :disabled="!dateFrom && !dateTo" @click="handleClearFilter">
          <icon name="mdi:filter-remove-outline" size="20" />
          <span>Clear</span>
        </button>
      </div>
    </div>

    <div class="flex flex-col gap-2">
      <h4>
        Highlights
      </h4>

      <div class="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-4">
        <div v-for="item in summaryItems" :key="item.label" class="card flex h-full items-start gap-2 md:gap-4">
          <icon :name="item.icon" size="30" class="text-caption-info shrink-0" />
          <div class="flex h-full min-w-0 flex-1 flex-col items-start text-start">
            <p class="text-caption w-full truncate">
              {{ item.label }}
            </p>
            <span class="mt-auto w-full truncate text-lg font-semibold">{{ item.value }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { vMaska } from "maska/vue"

const analyticsStore = useAnalyticsStore()
const { totalViews, totalClicks, clickRate, joinedAt } = useAnalyticsData()
const dateFrom = ref("")
const dateTo = ref("")
const fromDisplay = ref("")
const toDisplay = ref("")
const activePreset = ref("")

const datePresets = [
  { id: "7d", label: "Last 7 days", days: 7 },
  { id: "30d", label: "Last 30 days", days: 30 },
  { id: "90d", label: "Last 90 days", days: 90 },
  { id: "365d", label: "Last 12 months", days: 365 },
] as const

const presetOptions = [{ label: "Custom", value: "" }, ...datePresets.map(p => ({ label: p.label, value: p.id }))]

const summaryItems = computed(() => [
  { label: "Total Page Views", icon: "mdi:file-eye-outline", value: totalViews.value },
  { label: "Total Clicks", icon: "mdi:cursor-default-click-outline", value: totalClicks.value },
  { label: "Click Rate", icon: "mdi:file-percent-outline", value: `${clickRate.value}%` },
  { label: "Joined On", icon: "mdi:calendar-clock-outline", value: joinedAt.value ? new Date(joinedAt.value).toLocaleDateString("en-US", { year: "2-digit", month: "short", day: "numeric" }) : "N/A" },
])

function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function parseDate(raw: string): string {
  const cleaned = raw.trim()
  if (!cleaned) {
    return ""
  }
  const match = cleaned.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/)
  if (!match) {
    return ""
  }

  const [, y, mo, d] = match
  const month = Number(mo)
  const day = Number(d)
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return ""
  }

  return `${y}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

function toDisplayDate(internal: string): string {
  if (!internal) {
    return ""
  }

  const [y, m, d] = internal.split("-")
  return `${y}/${m}/${d}`
}

function commitDate(raw: string, field: "dateFrom" | "dateTo"): string {
  activePreset.value = ""
  const parsed = parseDate(raw)
  if (field === "dateFrom") {
    dateFrom.value = parsed
  }
  else { dateTo.value = parsed }
  return parsed ? toDisplayDate(parsed) : raw
}

async function onPresetChange(id: string) {
  if (!id) {
    return
  }

  const preset = datePresets.find(p => p.id === id)
  if (!preset) {
    return
  }

  const to = new Date()
  const from = new Date()
  from.setDate(from.getDate() - (preset.days - 1))

  dateFrom.value = toISODate(from)
  dateTo.value = toISODate(to)
  fromDisplay.value = toDisplayDate(dateFrom.value)
  toDisplay.value = toDisplayDate(dateTo.value)

  await analyticsStore.getAnalytics(dateFrom.value, dateTo.value)
}

async function handleApplyFilter() {
  const from = parseDate(fromDisplay.value)
  const to = parseDate(toDisplay.value)
  dateFrom.value = from
  dateTo.value = to
  fromDisplay.value = from ? toDisplayDate(from) : fromDisplay.value
  toDisplay.value = to ? toDisplayDate(to) : toDisplay.value
  await analyticsStore.getAnalytics(dateFrom.value || undefined, dateTo.value || undefined)
}

async function handleClearFilter() {
  dateFrom.value = ""
  dateTo.value = ""
  fromDisplay.value = ""
  toDisplay.value = ""
  activePreset.value = ""
  await analyticsStore.getAnalytics()
}
</script>
