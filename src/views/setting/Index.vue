<template>
  <Modal v-model:show="show" drawer :title="t('common.settings')" :width="440">
    <div class="setting-layout">
      <SettingSection :title="t('theme.setting')" icon="i-ant-design-bg-colors-outlined">
        <ThemeSetting />
      </SettingSection>
      <SettingSection :title="t('search.setting')" icon="i-ant-design-search-outlined">
        <SearchSetting />
      </SettingSection>
      <SettingSection :title="t('background.setting')" icon="i-ant-design-picture-outlined">
        <BackgroundSetting />
      </SettingSection>
      <SettingSection :title="t('layout.setting')" icon="i-ant-design-insert-row-above-outlined">
        <LayoutSetting />
      </SettingSection>
      <SettingSection
        v-if="store.topSite.enable"
        :title="t('topsite.setting')"
        icon="i-ant-design-appstore-outlined"
      >
        <TopSiteSetting />
      </SettingSection>
      <SettingSection :title="t('other.setting')" icon="i-ant-design-control-outlined">
        <OtherSetting />
      </SettingSection>
      <SettingSection :title="t('about.text')" icon="i-ant-design-info-circle-outlined">
        <About />
      </SettingSection>
    </div>
  </Modal>
</template>

<script lang="ts" setup vapor>
import { useSettingStore } from "@/store"
import { useI18n } from "@/plugins/i18n"
import Modal from "@/components/Modal.vue"
import SettingSection from "@/components/SettingSection.vue"
import ThemeSetting from "./ThemeSetting.vue"
import SearchSetting from "./SearchSetting.vue"
import BackgroundSetting from "./BackgroundSetting.vue"
import TopSiteSetting from "./TopSiteSetting.vue"
import LayoutSetting from "./LayoutSetting.vue"
import OtherSetting from "./OtherSetting.vue"
import About from "./About.vue"

const show = defineModel<boolean>("show", { required: true })
const { t } = useI18n()
const store = useSettingStore()
</script>

<style>
.setting-layout {
  display: grid;
  gap: 14px;
  --setting-accent: color-mix(in srgb, var(--primary-color) 70%, var(--title-color));
  --setting-tint: color-mix(in srgb, var(--primary-color) 10%, transparent);
}
</style>
