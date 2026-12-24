<template>
  <div class="setting-item" :class="{ horizontal: props.horizontal }">
    <div class="setting-label">
      <slot name="label">{{ props.label }}</slot>
    </div>
    <span v-if="props.valueText" class="setting-value">{{ props.valueText }}</span>
    <slot />
  </div>
</template>

<script lang="ts" setup vapor>
interface SettingItemProps {
  label?: string
  horizontal?: boolean
  valueText?: string
}

const props = defineProps<SettingItemProps>()
</script>

<style>
.setting-item {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 8px 12px;
  font-size: 14px;
}

.setting-item + .setting-item {
  margin-top: 16px;
}

.setting-item:not(.horizontal) > :not(.setting-label, .setting-value) {
  grid-column: 1 / -1;
}

.setting-item.horizontal {
  display: flex;
  min-height: 24px;
}

.setting-item.horizontal .setting-label {
  flex: 1;
}

.setting-item.horizontal select.field {
  width: 134px;
  max-width: 52%;
  text-overflow: ellipsis;
}

.setting-item.horizontal input[type="range"] {
  width: 44%;
}

.setting-item .setting-value {
  min-width: 44px;
  padding: 2px 6px;
  text-align: center;
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--setting-accent);
  background: var(--setting-tint);
  border-radius: 7px;
}

.setting-item.horizontal .setting-value {
  order: 1;
}
</style>
