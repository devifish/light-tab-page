<template>
  <div class="flex flex-wrap gap-10px py-2px">
    <button
      v-for="item of props.colors"
      :key="item"
      type="button"
      class="color-item flex-center"
      :aria-label="formatPaletteColor(item)"
      :aria-pressed="equalsIgnoreCase(value, item)"
      :style="{ backgroundColor: formatPaletteColor(item), borderRadius: props.radius }"
      @click="value = item"
    >
      <transition name="scale">
        <i v-if="equalsIgnoreCase(value, item)" class="i-ant-design-check-outlined" />
      </transition>
    </button>
  </div>
</template>

<script lang="ts" setup vapor>
import { equalsIgnoreCase } from "@/utils/common"
import { formatPaletteColor } from "@/utils/format"

interface ColorRadioProps {
  colors: string[]
  radius?: string
}

const props = withDefaults(defineProps<ColorRadioProps>(), {
  radius: "50%"
})
const value = defineModel<string>("value", { required: true })
</script>

<style>
.color-item {
  box-sizing: border-box;
  height: 26px;
  width: 26px;
  padding: 0;
  border: 2px solid var(--surface-color);
  color: var(--on-primary, white);
  box-shadow: 0 0 0 1px var(--border-color);
  cursor: pointer;
  transition: box-shadow 0.2s ease;
}

.color-item:hover,
.color-item[aria-pressed="true"] {
  box-shadow: 0 0 0 2px var(--setting-accent);
}
</style>
