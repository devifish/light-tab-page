<template>
  <SettingOptions v-model="theme.mode" name="theme" :label="t('theme.mode')" :options="themeModes" />

  <SettingItem :label="t('theme.primaryColor')">
    <ColorRadio v-model:value="theme.primaryColor" :colors="primaryColors" />
  </SettingItem>

  <SettingSwitch
    v-if="background.type === BackgroundType.Local"
    :model-value="isColorPalette"
    :label="t('theme.wallpaperPalette')"
    :disabled="loading || (!isColorPalette && !background.url)"
    @update:model-value="changeColorPalette"
  >
    <span class="tag">{{ t("common.experimen") }}</span>
  </SettingSwitch>
</template>

<script lang="ts" setup vapor>
import { computed, ref } from "vue"
import { storeToRefs } from "pinia"
import { BackgroundType, ThemeMode } from "@/types/setting"
import { useSettingStore } from "@/store"
import { useI18n } from "@/plugins/i18n"
import { isEmpty } from "@/utils/common"
import { fromUrl } from "@/utils/palette"
import ColorRadio from "@/components/ColorRadio.vue"
import SettingItem from "@/components/SettingItem.vue"
import SettingOptions from "@/components/SettingOptions.vue"
import SettingSwitch from "@/components/SettingSwitch.vue"
import AutoMode from "@/assets/auto-mode.svg"
import LightMode from "@/assets/light-mode.svg"
import DarkMode from "@/assets/dark-mode.svg"

const themeModes = [
  { labelKey: "theme.auto", value: ThemeMode.Auto, icon: AutoMode },
  { labelKey: "theme.light", value: ThemeMode.Light, icon: LightMode },
  { labelKey: "theme.dark", value: ThemeMode.Dart, icon: DarkMode }
]

const { t } = useI18n()
const settingStore = useSettingStore()
const { theme, primaryColors, background } = storeToRefs(settingStore)
const loading = ref(false)
const isColorPalette = computed(() => !isEmpty(theme.value.colorPalette))

/**
 * 生成调色板期间可能更换壁纸，仅保留当前壁纸的结果
 */
async function changeColorPalette(enabled: boolean) {
  const { url } = background.value
  if (!enabled) {
    theme.value.colorPalette = []
    return
  }

  if (!url) return

  loading.value = true
  try {
    const colors = await fromUrl(url)
    if (url === background.value.url) theme.value.colorPalette = colors
  } finally {
    loading.value = false
  }
}
</script>
