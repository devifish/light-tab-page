<template>
  <div
    v-if="background.url"
    class="absolute bg-cover bg-center bg-no-repeat"
    :style="{
      backgroundImage: `url(${background.url})`,
      inset: toPixel(-2 * blur),
      filter: `blur(${toPixel(blur)})`
    }"
  >
    <div
      class="h-full w-full"
      :style="{ backgroundColor: background.maskColor?.toString(), opacity: maskOpacity }"
    ></div>
  </div>
</template>

<script lang="ts" setup vapor>
import { computed, onWatcherCleanup, watchSyncEffect } from "vue"
import { BackgroundType, ThemeMode } from "@/types/setting"
import { useSettingStore } from "@/store"
import { getDailyWallpaperUrl } from "@/api/bing"
import { isObjectURL } from "@/utils/browser"
import { toPixel } from "@/utils/format"
import { isImageFile } from "@/utils/img"
import { storeToRefs } from "pinia"

const settingStore = useSettingStore()
const { background, currentTheme } = storeToRefs(settingStore)
const blur = computed(() => background.value.blur ?? 0)

// 监听壁纸类型，仅在使用本地壁纸时监听图片 ID
watchSyncEffect(loadWallpaper)

// 遮罩不透明度
const maskOpacity = computed(() => {
  const defaultOpacity = 0.75
  const { maskOpacity, autoOpacity } = background.value

  return autoOpacity && currentTheme.value === ThemeMode.Dart
    ? (defaultOpacity + (1 - defaultOpacity) * maskOpacity!).toFixed(2)
    : maskOpacity
})

async function loadWallpaper() {
  const { type } = background.value

  // 更换壁纸或卸载组件时释放旧地址，忽略未完成的请求
  let cancelled = false
  onWatcherCleanup(() => {
    cancelled = true
    const { url } = background.value
    if (url && isObjectURL(url)) URL.revokeObjectURL(url)
    background.value.url = null
  })

  if (type === BackgroundType.Bing) {
    const url = await getDailyWallpaperUrl()
    if (cancelled) return
    background.value.url = url
    return
  }

  if (type !== BackgroundType.Local) return
  const { id } = background.value
  if (!id) return

  const file = await settingStore.getBackgroundImage(id)
  if (cancelled) return
  if (!file || !isImageFile(file)) {
    background.value.id = null
    return
  }

  background.value.url = URL.createObjectURL(file)
}
</script>
