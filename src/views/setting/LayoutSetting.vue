<template>
  <SettingSwitch
    :model-value="topSite.enable"
    :label="t('layout.topSiteBar')"
    :disabled="!isExtension || requestingPermission"
    @update:model-value="changeTopSite"
  >
    <IconTooltip v-if="!topSite.enable" :title="t('layout.topSiteBarTip')" type="warn" />
  </SettingSwitch>

  <template v-if="topSite.enable">
    <div class="setting-columns grid grid-cols-2 items-center gap-16px">
      <SettingRange v-model="topSite.col" :label="t('layout.column')" :min="4" :max="8" />
      <SettingRange v-model="topSite.row" :label="t('layout.row')" :min="1" :max="3" />
    </div>
    <SettingRange v-model="topSite.gap" :label="t('layout.space')" :max="48" unit="px" />
  </template>

  <SettingOptions
    v-model="layout.align"
    name="align"
    :label="t('layout.align.text')"
    :options="alignments"
  />
</template>

<script lang="ts" setup vapor>
import { ref } from "vue"
import { storeToRefs } from "pinia"
import { useSettingStore } from "@/store"
import { AlignType } from "@/types/setting"
import { isExtension, Permis, requestPermissions } from "@/plugins/extension"
import { useI18n } from "@/plugins/i18n"
import IconTooltip from "@/components/IconTooltip.vue"
import SettingOptions from "@/components/SettingOptions.vue"
import SettingRange from "@/components/SettingRange.vue"
import SettingSwitch from "@/components/SettingSwitch.vue"

const { t } = useI18n()
const settingStore = useSettingStore()
const { topSite, layout } = storeToRefs(settingStore)
const alignments = [
  { labelKey: "layout.align.searchCenter", value: AlignType.searchCenter },
  { labelKey: "layout.align.overallCenter", value: AlignType.overallCenter }
]
const requestingPermission = ref(false)

/**
 * 授权成功后再开启导航，避免提前触发网站同步
 */
async function changeTopSite(enabled: boolean) {
  if (!enabled) {
    topSite.value.enable = false
    return
  }

  requestingPermission.value = true
  try {
    const granted = await requestPermissions(Permis.topSite)
    if (granted) topSite.value.enable = true
  } finally {
    requestingPermission.value = false
  }
}
</script>

<style>
.setting-columns {
  margin: 16px 0;
}

.setting-columns .setting-item {
  margin-top: 0;
}
</style>
