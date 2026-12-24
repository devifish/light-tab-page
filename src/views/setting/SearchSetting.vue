<template>
  <SettingItem horizontal>
    <template #label>
      <span>{{ t("search.engine") }}</span>
      <button
        class="icon-btn engine-setting"
        :title="t('search.manage')"
        :aria-label="t('search.manage')"
        @click="manageVisible = true"
      >
        <i class="i-ant-design-setting-outlined" />
      </button>
    </template>
    <select v-model="setting.currentEngine" class="field" :aria-label="t('search.engine')">
      <option v-for="item in searchStore.searchEngineOptions" :key="item.value" :value="item.value">
        {{ item.label }}
      </option>
    </select>
  </SettingItem>

  <SettingItem horizontal>
    <template #label>
      <span>{{ t("search.suggestApi") }}</span>
      <IconTooltip
        v-if="setting.suggestion === SearchSuggestion.none"
        :title="t('search.suggestApiTip')"
        type="warn"
      />
    </template>
    <select
      class="field"
      :aria-label="t('search.suggestApi')"
      :value="setting.suggestion"
      :disabled="!isExtension"
      @change="changeSuggestion"
    >
      <option :value="SearchSuggestion.none">{{ t("search.suggestNone") }}</option>
      <option :value="SearchSuggestion.baidu">{{ t("search.baidu") }} API</option>
      <option :value="SearchSuggestion.bing">Bing API</option>
      <option :value="SearchSuggestion.google">Google API</option>
    </select>
  </SettingItem>

  <SettingRange
    v-model="setting.searchInputRadius"
    :label="t('search.searchRound')"
    :max="26"
    unit="px"
  />
  <SettingSwitch
    :model-value="setting.openPageTarget === OpenPageTarget.Blank"
    :label="t('search.newTabOpen')"
    @update:model-value="setting.openPageTarget = $event ? OpenPageTarget.Blank : OpenPageTarget.Self"
  />
  <SettingSwitch v-model="setting.showEngineIcon" :label="t('search.showEngineIcon')" />
  <SettingSwitch v-model="setting.showEngineSelect" :label="t('search.showEngineSelet')" />

  <SearchManage v-model:show="manageVisible" />
</template>

<script lang="ts" setup vapor>
import { ref } from "vue"
import { storeToRefs } from "pinia"
import { OpenPageTarget, SearchSuggestion } from "@/types/search"
import { Permis, isExtension, requestPermissions } from "@/plugins/extension"
import { useSettingStore, useSearchStore } from "@/store"
import { useI18n } from "@/plugins/i18n"
import IconTooltip from "@/components/IconTooltip.vue"
import SettingItem from "@/components/SettingItem.vue"
import SettingRange from "@/components/SettingRange.vue"
import SettingSwitch from "@/components/SettingSwitch.vue"
import SearchManage from "./SearchManage.vue"

const { t } = useI18n()
const settingStore = useSettingStore()
const searchStore = useSearchStore()
const { search: setting } = storeToRefs(settingStore)
const manageVisible = ref(false)

/**
 * 启用建议前先申请权限，用户拒绝时恢复原选项
 */
async function changeSuggestion(event: Event) {
  const select = event.target as HTMLSelectElement
  const suggestion = Number(select.value)
  if (suggestion !== SearchSuggestion.none) {
    const granted = await requestPermissions(Permis.suggestion)
    if (!granted) {
      select.value = String(setting.value.suggestion)
      return
    }
  }

  setting.value.suggestion = suggestion
}
</script>

<style>
.setting-item .engine-setting {
  margin-left: 4px;
  width: 26px;
  height: 26px;
  vertical-align: middle;
  color: var(--primary-color);
}
</style>
