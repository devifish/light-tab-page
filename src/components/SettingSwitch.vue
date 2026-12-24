<template>
  <SettingItem horizontal>
    <template #label>
      {{ props.label }}
      <slot />
    </template>
    <button
      type="button"
      role="switch"
      class="switch"
      :aria-label="props.label"
      :aria-checked="enabled"
      :disabled="props.disabled"
      @click="enabled = !enabled"
    ></button>
  </SettingItem>
</template>

<script lang="ts" setup vapor>
import SettingItem from "./SettingItem.vue"

interface SettingSwitchProps {
  label: string
  disabled?: boolean
}

const props = defineProps<SettingSwitchProps>()
const enabled = defineModel<boolean>({ default: false })
</script>
