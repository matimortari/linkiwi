<template>
  <div class="navigation-group w-full justify-between gap-4 py-2" :class="disabled ? 'cursor-not-allowed opacity-50' : ''">
    <label :for="id" class="text-sm font-medium" :class="disabled ? 'line-through' : ''">{{ label }}</label>

    <div class="relative max-w-1/2">
      <select
        :id="id" :value="value"
        :disabled="disabled" class="w-full cursor-pointer pr-8 pl-3 text-xs font-medium tracking-tight transition-colors hover:border-muted-foreground disabled:cursor-not-allowed"
        @change="emit('update:value', ($event.target && ($event.target as HTMLSelectElement).value) ?? '')"
      >
        <option v-for="option in options" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
      <icon name="mdi:chevron-down" size="15" class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground" />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  id: string
  label: string
  value: string | undefined
  options: ReadonlyArray<{ label: string, value: string }>
  disabled?: boolean
}>()

const emit = defineEmits<{ "update:value": [value: string] }>()
</script>
