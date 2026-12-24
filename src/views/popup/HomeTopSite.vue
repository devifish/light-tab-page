<template>
  <div class="h-full">
    <ul v-if="store.topSites.length" class="grid grid-cols-3 gap-1 p-2">
      <li v-for="item of store.topSites" :key="item.url" class="min-w-0">
        <a
          class="popup-site flex-center flex-col gap-2"
          :href="item.url"
          :title="item.title"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon
            class="popup-site-icon"
            :text-icon="item.textIcon"
            :src="item.icon"
            :title="item.title"
          />
          <span class="max-w-full truncate">{{ item.title }}</span>
        </a>
      </li>
    </ul>
    <div v-else class="popup-empty">
      <span><i class="i-ant-design-appstore-outlined" aria-hidden="true"></i></span>
      {{ t("popup.emptyTopsite") }}
    </div>
  </div>
</template>

<script lang="ts" setup vapor>
import Icon from "@/components/Icon.vue"
import { useI18n } from "@/plugins/i18n"
import useTopSiteStore from "@/store/top-site"

const { t } = useI18n()
const store = useTopSiteStore()
</script>

<style>
.popup-site {
  height: 96px;
  padding: 0 6px;
  border-radius: 12px;
  color: var(--text-color);
  text-decoration: none;
  font-size: 12px;
  transition: background-color 0.15s ease;
}

.popup-site:hover,
.popup-site:focus-visible {
  background: var(--hover-color);
}

.popup-site-icon {
  width: 50px;
  height: 50px;
  border-radius: 14px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  box-shadow: 0 2px 5px rgb(0 0 0 / 4%);
}
</style>
