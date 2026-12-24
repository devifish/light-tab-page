<template>
  <span
    class="ml-4px inline-flex align-middle"
    role="img"
    :aria-label="props.title"
    :title="props.title"
  >
    <slot>
      <i v-if="props.type === 'warn'" class="i-ant-design-exclamation-circle-outlined text-#faad14" />
      <i v-else-if="props.type === 'success'" class="i-ant-design-check-circle-outlined text-#52c41a" />
      <i v-else-if="props.type === 'error'" class="i-ant-design-close-circle-outlined text-#ff4d4f" />
      <i v-else class="i-ant-design-info-circle-outlined text-#1677ff" />
    </slot>
  </span>
</template>

<script lang="ts" setup vapor>
interface IconTooltipProps {
  title: string
  type?: "error" | "info" | "warn" | "success"
}

const props = defineProps<IconTooltipProps>()
</script>
