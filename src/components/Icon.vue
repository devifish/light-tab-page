<template>
  <span class="relative block">
    <span
      class="absolute inset-0 z-1 m-auto"
      :style="{ width: sizePixel, height: sizePixel, fontSize: sizePixel }"
    >
      <span v-if="props.textIcon || !props.src" class="block select-none text-center leading-none">
        {{ fontIcon }}
      </span>
      <img v-else class="block h-full w-full" :src="props.src" alt="" draggable="false" />
    </span>

    <slot />
  </span>
</template>

<script lang="ts" setup vapor>
import { toPixel } from "@/utils/format"
import { computed } from "vue"

interface IconProps {
  src?: string
  textIcon?: boolean
  title?: string
  size?: number
}

const props = withDefaults(defineProps<IconProps>(), {
  textIcon: false,
  size: 32
})

const sizePixel = computed(() => toPixel(props.size))
const fontIcon = computed(() => props.title?.trim().charAt(0).toUpperCase() || "无")
</script>
