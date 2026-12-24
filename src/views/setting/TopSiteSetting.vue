<template>
  <SettingItem horizontal>
    <template #label>
      {{ t("topsite.topSiteData") }}
      <span v-if="topSiteStore.lastUpdateTime" class="block text-12px text-muted">
        {{ t("topsite.topSiteDataTip", [lastUpdateTime]) }}
      </span>
    </template>

    <button class="btn shrink-0" :disabled="syncing" @click="syncBrowserTopSites">
      <i v-if="syncing" class="i-ant-design-loading-outlined animate-spin" />
      {{ t("topsite.sync") }}
    </button>
  </SettingItem>

  <SettingRange
    v-model="topSite.iconSize"
    :label="t('topsite.iconSize')"
    :min="16"
    :max="topSite.boardSize"
    :step="8"
    unit="px"
    horizontal
  />

  <SettingRange
    v-model="topSite.boardSize"
    :label="t('topsite.boardSize')"
    :min="16"
    :max="96"
    :step="8"
    unit="px"
    horizontal
  />

  <SettingRange
    v-model="topSite.boardOpacity"
    :label="t('topsite.boardOpacity')"
    :max="1"
    :step="0.01"
    unit="%"
    horizontal
  />

  <SettingRange
    v-model="topSite.boardRadius"
    :label="t('topsite.boardRound')"
    :max="topSite.boardSize / 2"
    unit="px"
    horizontal
  />
</template>

<script lang="ts" setup vapor>
import { useSettingStore } from "@/store"
import useTopSiteStore from "@/store/top-site"
import { computed, ref } from "vue"
import { Permis, requestPermissions } from "@/plugins/extension"
import { sleep } from "@/utils/async"
import dayjs from "@/plugins/dayjs"
import { useI18n } from "@/plugins/i18n"
import { storeToRefs } from "pinia"
import SettingItem from "@/components/SettingItem.vue"
import SettingRange from "@/components/SettingRange.vue"

const { t } = useI18n()
const settingStore = useSettingStore()
const topSiteStore = useTopSiteStore()
const { topSite } = storeToRefs(settingStore)

const syncing = ref(false)
const lastUpdateTime = computed(() => dayjs(topSiteStore.lastUpdateTime).fromNow())

/**
 * 同步浏览器最近浏览
 */
async function syncBrowserTopSites() {
  syncing.value = true
  try {
    // 手动同步时允许重新授权，申请权限前不能等待
    const granted = await requestPermissions(Permis.topSite)
    if (!granted) return

    await sleep(1000)
    await topSiteStore.syncBrowserTopSites()
  } finally {
    syncing.value = false
  }
}
</script>
