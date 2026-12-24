<template>
  <RouterView />
</template>

<script lang="ts" setup vapor>
import { watchEffect } from "vue"
import { RouterView } from "vue-router/experimental/vapor"
import { useSettingStore } from "@/store"
import { useI18n } from "@/plugins/i18n"
import { ThemeMode } from "@/types/setting"
import { formatPaletteColor } from "@/utils/format"

const setting = useSettingStore()
const { locale } = useI18n()
const root = document.documentElement

// 在路由页面首次渲染前应用用户主题和语言
watchEffect(() => {
  const primaryColor = formatPaletteColor(setting.theme.primaryColor)
  root.dataset.theme = setting.currentTheme === ThemeMode.Dart ? "dark" : "light"
  root.style.setProperty("--primary-color", primaryColor)
  root.style.setProperty("--on-primary", getButtonTextColor(primaryColor))
})

watchEffect(() => {
  const language = setting.currentLang
  root.lang = language
  locale.value = language
})

/**
 * 壁纸调色板可能包含很浅的主色，按亮度调整按钮文字和图标
 */
function getButtonTextColor(color: string) {
  const red = parseInt(color.slice(1, 3), 16)
  const green = parseInt(color.slice(3, 5), 16)
  const blue = parseInt(color.slice(5, 7), 16)
  const brightness = red * 0.299 + green * 0.587 + blue * 0.114
  return brightness > 150 ? "#172034" : "#fff"
}
</script>
