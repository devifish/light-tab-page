<template>
  <main class="popup-layout flex flex-col">
    <header class="popup-header flex items-center gap-4">
      <button
        v-if="setting.topSite.enable"
        class="popup-tab flex items-center gap-1.5"
        :aria-pressed="!showHistory"
        @click="setting.popup.current = 0"
      >
        <i class="i-ant-design-appstore-outlined" aria-hidden="true"></i>
        {{ t("popup.topsite") }}
      </button>
      <button
        class="popup-tab flex items-center gap-1.5"
        :aria-pressed="showHistory"
        @click="setting.popup.current = historyIndex"
      >
        <i class="i-ant-design-history-outlined" aria-hidden="true"></i>
        {{ t("popup.searchHistory") }}
      </button>

      <button
        v-if="showHistory && search.history.length"
        class="icon-btn ml-auto"
        :title="t('common.clean')"
        :aria-label="t('common.clean')"
        @click="search.cleanHistory()"
      >
        <i class="i-ant-design-rest-outlined" aria-hidden="true"></i>
      </button>
    </header>

    <div class="flex-1 overflow-y-auto overflow-x-hidden">
      <Transition name="fade" mode="out-in">
        <SearchHistory v-if="showHistory" />
        <HomeTopSite v-else />
      </Transition>
    </div>
  </main>
</template>

<script lang="ts" setup vapor>
import { computed } from "vue"
import { useSearchStore, useSettingStore } from "@/store"
import { useI18n } from "@/plugins/i18n"
import HomeTopSite from "./HomeTopSite.vue"
import SearchHistory from "./SearchHistory.vue"

const { t } = useI18n()
const setting = useSettingStore()
const search = useSearchStore()

// 沿用原有菜单索引，关闭导航栏后始终展示历史记录
const historyIndex = computed(() => (setting.topSite.enable ? 1 : 0))
const showHistory = computed(() => !setting.topSite.enable || setting.popup.current === 1)
</script>

<style>
.popup-layout {
  width: 320px;
  height: 500px;
  background: var(--surface-color);
}

.popup-header {
  height: 54px;
  padding: 0 14px 0 18px;
  border-bottom: 1px solid var(--border-color);
}

.popup-tab {
  position: relative;
  height: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: var(--muted-color);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.15s ease;
}

.popup-tab:hover,
.popup-tab[aria-pressed="true"] {
  color: var(--title-color);
}

.popup-tab[aria-pressed="true"] i {
  color: var(--primary-color);
}

.popup-tab[aria-pressed="true"]::after {
  content: "";
  position: absolute;
  inset: auto 0 -1px;
  height: 2px;
  border-radius: 2px;
  background: var(--primary-color);
}

.popup-empty {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 14px;
  height: 100%;
  color: var(--muted-color);
  font-size: 14px;
}

.popup-empty span {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  color: var(--primary-color);
  background: color-mix(in srgb, var(--primary-color) 9%, transparent);
}

.popup-empty i {
  width: 28px;
  height: 28px;
}
</style>
