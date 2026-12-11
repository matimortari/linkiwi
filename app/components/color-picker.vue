<template>
  <div class="navigation-group w-full justify-between gap-4 py-2" :class="disabled ? 'cursor-not-allowed opacity-50' : ''">
    <label :for="id" class="text-sm font-medium" :class="disabled ? 'line-through' : ''">{{ label }}</label>

    <div class="navigation-group gap-3 rounded-full border bg-card py-1 pr-1 pl-3 transition-colors hover:border-muted-foreground">
      <span class="font-mono text-xs font-medium tracking-tight text-muted-foreground uppercase">{{ value }}</span>
      <input
        :id="id" type="color"
        :value="value" :disabled="disabled"
        class="size-6 border-0 p-0"
        @input="emit('update:value', ($event.target as HTMLInputElement)?.value)"
      >
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  id?: string
  label?: string
  value?: string
  disabled?: boolean
}>(), { value: "#000000", disabled: false })

const emit = defineEmits<{ "update:value": [value: string] }>()
</script>
