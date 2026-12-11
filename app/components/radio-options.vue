<template>
  <section class="flex w-full flex-col gap-2">
    <h6 class="text-muted-foreground">
      {{ label }}
    </h6>

    <div class="flex flex-col gap-3 py-2" role="radiogroup" :aria-label="label">
      <label v-for="option in options" :key="option.value" class="navigation-group group cursor-pointer" :class="value === option.value ? '' : 'text-muted-foreground'">
        <input
          type="radio" :value="option.value"
          :checked="value === option.value" :name="name"
          @change="emit('update:value', option.value)"
        >
        <span class="text-sm font-medium tracking-tight transition-colors group-hover:text-foreground" :class="value === option.value ? '' : 'text-muted-foreground'">{{ option.label }}</span>
      </label>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  name?: string
  label?: string
  value?: string
  options: ReadonlyArray<{ label: string, value: string }>
}>()

const emit = defineEmits<{ "update:value": [value: string] }>()
</script>
