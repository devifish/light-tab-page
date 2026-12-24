<template>
  <SettingItem :label="props.label" :value-text="valueText" :horizontal="props.horizontal">
    <input
      v-model.number="current"
      type="range"
      class="setting-range"
      :min="props.min"
      :max="props.max"
      :step="props.step"
      :style="{ '--range-progress': progress }"
      :aria-label="props.label"
    />
  </SettingItem>
</template>

<script lang="ts" setup vapor>
import { computed } from "vue"
import { toPixel, toPercent } from "@/utils/format"
import SettingItem from "./SettingItem.vue"

interface SettingRangeProps {
  label: string
  min?: number
  max: number
  step?: number
  unit?: "px" | "%"
  horizontal?: boolean
}

const props = withDefaults(defineProps<SettingRangeProps>(), { min: 0, step: 1 })
const value = defineModel<number>({ default: 0 })

// 范围变化时只限制显示值，用户拖动当前滑块时才写入配置
const current = computed({
  get: () => Math.min(props.max, Math.max(props.min, value.value)),
  set: (next: number) => (value.value = next)
})

const valueText = computed(() => {
  if (props.unit === "%") return toPercent(current.value)
  if (props.unit === "px") return toPixel(current.value)
  return String(current.value)
})

// 导航底板缩至最小时，图标大小的上下限相同
const progress = computed(() => {
  const { min, max } = props
  if (max <= min) return "0%"
  return `${((current.value - min) / (max - min)) * 100}%`
})
</script>

<style>
/* 固定轨道底色，避免浏览器随主题色自动切换黑底。高对比度模式保留系统控件 */
@media (forced-colors: none) {
  .setting-range {
    --range-track: linear-gradient(
      to right,
      var(--setting-accent) var(--range-progress),
      var(--border-color) var(--range-progress)
    );
    appearance: none;
    height: 22px;
    padding: 0;
    border: 0;
    background: transparent;
  }

  .setting-range::-webkit-slider-runnable-track {
    height: 4px;
    border-radius: 2px;
    background: var(--range-track);
  }

  .setting-range::-webkit-slider-thumb {
    appearance: none;
    width: 16px;
    height: 16px;
    margin-top: -6px;
    border: 2px solid var(--surface-color);
    border-radius: 50%;
    background: var(--setting-accent);
    box-shadow: 0 0 0 1px var(--border-color);
  }

  .setting-range::-moz-range-track {
    height: 4px;
    border-radius: 2px;
    background: var(--range-track);
  }

  .setting-range::-moz-range-thumb {
    box-sizing: border-box;
    width: 16px;
    height: 16px;
    border: 2px solid var(--surface-color);
    border-radius: 50%;
    background: var(--setting-accent);
    box-shadow: 0 0 0 1px var(--border-color);
  }
}
</style>
