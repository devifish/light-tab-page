<template>
  <div class="h-full">
    <ul v-if="store.history.length" class="p-2">
      <li
        v-for="(item, index) of store.history"
        :key="item.timestamp"
        class="history-line flex items-center"
      >
        <button
          class="history-search flex items-center min-w-0 flex-1 gap-2.5"
          :disabled="!store.searchEngines[item.engineId]"
          :title="item.searchText"
          @click="openSearchPage(item)"
        >
          <span class="history-logo grid place-items-center shrink-0">
            <img
              v-if="store.searchEngines[item.engineId]?.icon"
              :src="store.searchEngines[item.engineId].icon"
              class="h-18px w-18px object-contain"
              alt=""
            />
            <i v-else class="i-ant-design-search-outlined" aria-hidden="true"></i>
          </span>
          <span class="truncate">{{ item.searchText }}</span>
          <span class="history-time shrink-0 ml-auto">{{ dayjs(item.timestamp).fromNow() }}</span>
        </button>

        <button
          class="history-delete icon-btn"
          :title="t('common.delete')"
          :aria-label="t('search.delete', [item.searchText])"
          @click="store.deleteHistory(index)"
        >
          <i class="i-ant-design-close-outlined" aria-hidden="true"></i>
        </button>
      </li>
    </ul>
    <div v-else class="popup-empty">
      <span><i class="i-ant-design-history-outlined" aria-hidden="true"></i></span>
      {{ t("popup.emptyHistory") }}
    </div>
  </div>
</template>

<script lang="ts" setup vapor>
import { OpenPageTarget, type HistoryItem } from "@/types/search"
import dayjs from "@/plugins/dayjs"
import { useI18n } from "@/plugins/i18n"
import { useSearchStore } from "@/store"

const { t } = useI18n()
const store = useSearchStore()
store.loadHistory()

/**
 * 使用历史记录对应的搜索引擎重新搜索
 */
function openSearchPage(history: HistoryItem) {
  store.openSearchPage({
    engine: history.engineId,
    text: history.searchText,
    target: OpenPageTarget.Blank
  })
}
</script>

<style>
.history-line {
  position: relative;
  border-radius: 10px;
  transition: background-color 0.15s ease;
}

.history-line:hover,
.history-line:focus-within {
  background: var(--hover-color);
}

.history-search {
  height: 46px;
  padding: 0 10px;
  border: 0;
  background: none;
  color: var(--text-color);
  font-size: 14px;
  cursor: pointer;
}

.history-search:disabled {
  color: var(--muted-color);
  cursor: default;
}

.history-logo {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: #fff;
  color: #777;
}

.history-time {
  color: var(--muted-color);
  font-size: 12px;
}

.history-line .history-delete {
  position: absolute;
  right: 5px;
  opacity: 0;
  pointer-events: none;
}

.history-line:hover .history-time,
.history-line:focus-within .history-time {
  visibility: hidden;
}

.history-line:hover .history-delete,
.history-line:focus-within .history-delete {
  opacity: 1;
  pointer-events: auto;
}

.history-line .history-delete:hover {
  color: var(--danger-color);
}
</style>
