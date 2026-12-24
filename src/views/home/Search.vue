<template>
  <div class="flex flex-col items-center gap-40px">
    <img
      v-if="searchSetting.showEngineIcon"
      class="h-56px max-w-full object-contain"
      :src="search.currentUseEngine.icon"
      :alt="search.currentUseEngine.name"
      draggable="false"
    />

    <div
      role="search"
      class="search-bar relative flex w-full items-center"
      :style="{ '--search-radius': toPixel(searchSetting.searchInputRadius) }"
    >
      <div v-if="searchSetting.showEngineSelect" class="search-engine relative h-full shrink-0">
        <select
          v-model="searchSetting.currentEngine"
          :aria-label="t('search.engine')"
          @change="searchInput?.focus()"
        >
          <option v-for="item in search.searchEngineOptions" :key="item.value" :value="item.value">
            {{ item.label }}
          </option>
        </select>
        <span class="i-ant-design-down-outlined pointer-events-none absolute text-muted"></span>
      </div>

      <input
        ref="searchInput"
        class="search-complete min-w-0 flex-1"
        :value="searchText"
        :placeholder="t('home.search')"
        :aria-label="t('home.search')"
        role="combobox"
        autocomplete="off"
        aria-autocomplete="list"
        aria-controls="search-suggestions"
        :aria-expanded="suggestionVisible"
        :aria-activedescendant="activeSuggestion"
        @input="onInput"
        @compositionend="onInput"
        @keydown="onKeydown"
        @click="showSuggestion = true"
        @blur="showSuggestion = false"
      />

      <button class="btn primary search-button" :aria-label="t('home.search')" @click="onSearch">
        <span class="i-ant-design-search-outlined"></span>
      </button>

      <ul
        v-show="suggestionVisible"
        id="search-suggestions"
        class="search-suggestions absolute z-10 overflow-y-auto"
        role="listbox"
        @mousedown.prevent
      >
        <li
          v-for="(item, index) in searchSuggestion"
          :id="'suggestion-' + index"
          :key="index"
          class="flex cursor-pointer items-center gap-12px px-12px py-10px"
          role="option"
          :aria-selected="index === suggestionIndex"
          @click="selectSuggestion(item)"
        >
          <span class="i-ant-design-search-outlined shrink-0 text-muted"></span>
          <span class="truncate">{{ item }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script lang="ts" setup vapor>
import { useSettingStore, useSearchStore } from "@/store"
import { SearchSuggestion } from "@/types/search"
import { debounce } from "@/utils/async"
import { toPixel } from "@/utils/format"
import { storeToRefs } from "pinia"
import { ref, computed, nextTick, onMounted, watch } from "vue"
import { useI18n } from "@/plugins/i18n"

interface SearchProps {
  value?: string
}

const { t } = useI18n()
const setting = useSettingStore()
const search = useSearchStore()
const { search: searchSetting } = storeToRefs(setting)
const props = defineProps<SearchProps>()

const searchInput = ref<HTMLInputElement>()
const searchSuggestion = ref<string[]>([])
const suggestionIndex = ref(-1)
const showSuggestion = ref(false)
const suggestionVisible = computed(() => {
  const enabled = searchSetting.value.suggestion !== SearchSuggestion.none
  return enabled && showSuggestion.value && searchSuggestion.value.length > 0
})

const activeSuggestion = computed(() => {
  if (!suggestionVisible.value || suggestionIndex.value < 0) return
  return "suggestion-" + suggestionIndex.value
})

// 搜索内容
const searchText = ref(props.value ?? "")
watch(
  () => props.value,
  value => (searchText.value = value ?? "")
)
watch(() => searchSetting.value.suggestion, clearSuggestions)
onMounted(() => searchInput.value?.focus())

/**
 * 搜索框搜索事件
 * 将搜索内容重定向到搜索引擎
 */
function onSearch() {
  showSuggestion.value = false
  if (!searchText.value.trim()) return
  search.submitSearch(searchText.value)
}

/**
 * 输入内容或建议来源变化后，清除旧列表和键盘选中位置
 */
function clearSuggestions() {
  showSuggestion.value = false
  searchSuggestion.value = []
  suggestionIndex.value = -1
}

/**
 * 输入法组词时只更新文本，确认候选词后再请求建议
 */
function onInput(event: Event) {
  const value = (event.target as HTMLInputElement).value
  const { suggestion } = searchSetting.value
  searchText.value = value
  clearSuggestions()

  if (!value || suggestion === SearchSuggestion.none) return
  if (event instanceof InputEvent && event.isComposing) return

  showSuggestion.value = true
  debounceSearchSuggestion(value, suggestion)
}

const debounceSearchSuggestion = debounce(async (value: string, source: SearchSuggestion) => {
  if (value !== searchText.value || source !== searchSetting.value.suggestion) return
  const suggestions = await search.getSuggestion(value)
  if (value !== searchText.value || source !== searchSetting.value.suggestion) return

  searchSuggestion.value = suggestions
})

function selectSuggestion(value: string) {
  searchText.value = value
  showSuggestion.value = false
}

async function onKeydown(e: KeyboardEvent) {
  if (e.isComposing) return
  if (e.key === "Tab") return onSwitchEngines(e)
  if (e.key === "Enter") return onSearch()
  if (e.key === "Escape") {
    showSuggestion.value = false
    return
  }

  // 仅用方向键回填建议，直接回车仍搜索原文
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return
  if (searchSetting.value.suggestion === SearchSuggestion.none) return
  const length = searchSuggestion.value.length
  if (!length) return

  e.preventDefault()
  showSuggestion.value = true
  const index = suggestionIndex.value + (e.key === "ArrowDown" ? 1 : -1)
  suggestionIndex.value = index < 0 ? length - 1 : index % length
  searchText.value = searchSuggestion.value[suggestionIndex.value]

  // 键盘选择时让当前项保持可见
  await nextTick()
  const optionId = activeSuggestion.value
  if (optionId) document.getElementById(optionId)?.scrollIntoView({ block: "nearest" })
}

/**
 * 搜索框按 Tab / Shift+Tab
 * 切换当前的搜索引擎
 */
function onSwitchEngines(e: KeyboardEvent) {
  e.preventDefault()
  e.stopPropagation()

  const engines = search.searchEngineOptions
  if (engines.length < 2) return

  const currentIndex = engines.findIndex(item => item.value === searchSetting.value.currentEngine)
  const index = currentIndex + (e.shiftKey ? -1 : 1)
  searchSetting.value.currentEngine = engines[(index + engines.length) % engines.length].value
}
</script>

<style>
.search-bar {
  --inner-radius: max(0px, var(--search-radius) - 7px);
  height: 52px;
  padding: 6px;
  border: 1px solid var(--border-color);
  border-radius: var(--search-radius);
  background: var(--surface-color);
  box-shadow: 0 10px 36px rgb(15 23 42 / 8%), 0 2px 6px rgb(15 23 42 / 4%);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.search-bar:focus-within {
  border-color: color-mix(in srgb, var(--primary-color) 45%, var(--border-color));
  box-shadow:
    0 10px 36px rgb(15 23 42 / 10%),
    0 0 0 3px color-mix(in srgb, var(--primary-color) 8%, transparent);
}

.search-engine::after {
  content: "";
  position: absolute;
  inset: 10px 0 10px auto;
  border-right: 1px solid var(--border-color);
}

.search-engine select {
  width: clamp(90px, 20vw, 112px);
  height: 100%;
  padding: 0 34px 0 14px;
  border: 0;
  border-radius: var(--inner-radius);
  appearance: none;
  cursor: pointer;
  background: var(--surface-color);
  color: var(--title-color);
  font-size: 14px;
  font-weight: 500;
  text-overflow: ellipsis;
}

.search-engine select:hover {
  background: var(--hover-color);
}

.search-engine > span {
  inset: 0 14px 0 auto;
  margin: auto;
  width: 12px;
  height: 12px;
}

.search-complete {
  height: 100%;
  padding: 0 16px;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--text-color);
  caret-color: var(--primary-color);
  font-size: 16px;
}

.search-complete::placeholder {
  color: var(--muted-color);
}

.search-bar .search-button {
  width: 58px;
  height: 100%;
  border-radius: var(--inner-radius);
}

.search-button > span {
  width: 20px;
  height: 20px;
}

.search-suggestions {
  inset: calc(100% + 10px) -1px auto;
  max-height: min(320px, 40vh);
  padding: 6px;
  border: 1px solid var(--border-color);
  border-radius: min(var(--search-radius), 18px);
  background: var(--surface-color);
  box-shadow: var(--shadow);
}

.search-suggestions li {
  border-radius: min(var(--inner-radius), 11px);
}

.search-suggestions li:hover,
.search-suggestions li[aria-selected="true"] {
  background: var(--hover-color);
}

.search-suggestions li[aria-selected="true"] {
  color: var(--primary-color);
}
</style>
