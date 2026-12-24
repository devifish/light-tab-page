<template>
  <SettingItem :label="props.label">
    <div
      class="setting-options flex gap-4px rounded-12px p-4px"
      role="radiogroup"
      :aria-label="props.label"
    >
      <label v-for="option in props.options" :key="option.value" class="relative flex flex-1">
        <input
          v-model="value"
          type="radio"
          class="sr-only"
          :name="props.name"
          :value="option.value"
          :disabled="option.disabled"
        />
        <span class="flex-center flex-1 flex-col gap-6px rounded-9px px-4px py-8px text-13px">
          <img v-if="option.icon" :src="option.icon" alt="" width="44" height="38" />
          {{ t(option.labelKey) }}
        </span>
      </label>
    </div>
  </SettingItem>
</template>

<script lang="ts" setup vapor>
import { useI18n } from "@/plugins/i18n"
import SettingItem from "./SettingItem.vue"

interface SettingOption {
  labelKey: string
  value: number
  icon?: string
  disabled?: boolean
}

interface SettingOptionsProps {
  label: string
  name: string
  options: SettingOption[]
}

const { t } = useI18n()
const props = defineProps<SettingOptionsProps>()
const value = defineModel<number>({ required: true })
</script>

<style>
.setting-options {
  background: var(--hover-color);
}

.setting-options input + span {
  color: var(--muted-color);
  cursor: pointer;
  text-align: center;
}

.setting-options input:checked + span {
  background: var(--surface-color);
  box-shadow: 0 1px 4px rgb(15 23 42 / 10%);
  font-weight: 600;
  color: var(--setting-accent);
}

.setting-options input:focus-visible + span {
  outline: 2px solid var(--primary-color);
}

.setting-options input:disabled + span {
  cursor: not-allowed;
  opacity: 0.5;
}
</style>
