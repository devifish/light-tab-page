<template>
  <Modal v-model:show="show" :title="t('search.manage')" :width="600">
    <ul class="engine-list">
      <li
        v-for="item in searchEngines"
        :key="item.id"
        class="flex items-center gap-12px rounded-12px"
        :class="{ current: search.currentEngine === item.id }"
      >
        <div class="engine-logo flex-center shrink-0">
          <img :src="item.icon" alt="" class="w-80% h-28px object-contain" />
        </div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-10px">
            <strong class="truncate" :title="item.name">{{ item.name }}</strong>
            <span
              v-if="search.currentEngine === item.id"
              class="engine-current flex shrink-0 items-center gap-4px text-12px"
            >
              <i class="i-ant-design-check-circle-filled" />
              {{ t("search.using") }}
            </span>
            <span v-else-if="!defaultEngineKeys.includes(item.id)" class="tag shrink-0">
              {{ t("search.custom") }}
            </span>
          </div>
          <div class="mt-3px truncate text-13px text-muted" :title="item.description || item.baseUrl">
            {{ item.description || item.baseUrl }}
          </div>
        </div>

        <button
          v-if="!defaultEngineKeys.includes(item.id)"
          class="icon-btn text-danger"
          :title="t('search.delete', [item.name])"
          :aria-label="t('search.delete', [item.name])"
          :disabled="search.currentEngine === item.id"
          @click="deleteSearchEngine(item.id)"
        >
          <i class="i-ant-design-delete-outlined" />
        </button>
        <input
          v-model="search.useSearchEngines"
          type="checkbox"
          class="switch"
          :value="item.id"
          :disabled="search.currentEngine === item.id"
          :aria-label="t('search.enable', [item.name])"
        />
      </li>
    </ul>

    <template #action>
      <button class="btn primary" @click="addEngineState.show = true">
        <i class="i-ant-design-plus-outlined" />
        {{ t("search.add") }}
      </button>
    </template>
  </Modal>

  <Modal v-model:show="addEngineState.show" :title="t('search.add')" @after-leave="resetEngineForm">
    <form id="add-engine-form" class="grid gap-14px" @submit.prevent="addSearchEngine">
      <div class="grid grid-cols-2 gap-12px">
        <label class="form-item">
          {{ t("search.name") }}
          <input
            v-model.trim="addEngineState.name"
            class="field"
            placeholder="GitHub"
            pattern=".*\S.*"
            required
            autofocus
            @input="validateEngineName"
          />
        </label>
        <label class="form-item">
          {{ t("search.description") }}
          <input v-model.trim="addEngineState.description" class="field" />
        </label>
      </div>
      <label class="form-item">
        {{ t("search.iconUrl") }}
        <input
          v-model.trim="addEngineState.icon"
          type="url"
          class="field"
          placeholder="https://github.com/favicon.ico"
          pattern="(https?|ftp)://.+"
          required
        />
      </label>
      <label class="form-item">
        {{ t("search.searchUrl") }}
        <textarea
          v-model.trim="addEngineState.url"
          class="field"
          placeholder="https://github.com/search?q={searchText}"
          rows="2"
          required
          @input="validateSearchUrl"
        ></textarea>
        <span class="text-12px text-muted">{{ t("search.urlHint", ["{searchText}"]) }}</span>
      </label>
    </form>

    <template #action>
      <button class="btn" @click="addEngineState.show = false">{{ t("common.cancel") }}</button>
      <button class="btn primary" type="submit" form="add-engine-form">
        {{ t("search.saveEnable") }}
      </button>
    </template>
  </Modal>
</template>

<script lang="ts" setup vapor>
import { computed, reactive } from "vue"
import { storeToRefs } from "pinia"
import { useSettingStore, useSearchStore } from "@/store"
import { DEFAULT_SEARCH_ENGINES } from "@/store/search"
import type { SearchEngineItem } from "@/types/search"
import { useI18n } from "@/plugins/i18n"
import Modal from "@/components/Modal.vue"

const show = defineModel<boolean>("show", { required: true })
const { t } = useI18n()
const settingStore = useSettingStore()
const searchStore = useSearchStore()
const { search } = storeToRefs(settingStore)
const searchEngines = computed(() => Object.values(searchStore.searchEngines))
const defaultEngineKeys = Object.keys(DEFAULT_SEARCH_ENGINES)

const defaultEngineState = {
  show: false,
  name: "",
  url: "",
  icon: "",
  description: ""
}
const addEngineState = reactive({ ...defaultEngineState })

/**
 * 自定义引擎使用名称作为 ID，避免覆盖已有引擎
 */
function validateEngineName(event: Event) {
  const input = event.target as HTMLInputElement
  const name = input.value.trim()
  const exists = searchEngines.value.some(item => item.id === name)
  input.setCustomValidity(exists ? t("search.duplicateName") : "")
}

/**
 * 搜索地址使用多行输入框，补充原生网址校验
 */
function validateSearchUrl(event: Event) {
  const input = event.target as HTMLTextAreaElement
  const value = input.value.trim()
  try {
    const url = new URL(value)
    const valid = ["https:", "http:", "ftp:"].includes(url.protocol)
    input.setCustomValidity(valid ? "" : t("search.invalidUrl"))
  } catch {
    input.setCustomValidity(t("search.invalidUrl"))
  }
}

/**
 * 弹窗关闭后再清空表单，避免退出动画中内容闪烁
 */
function resetEngineForm() {
  Object.assign(addEngineState, defaultEngineState)
}

/**
 * 创建自定义搜索引擎并加入可用列表
 */
function addSearchEngine() {
  const { name, icon, description, url } = addEngineState
  const data: SearchEngineItem = {
    name,
    icon,
    description,
    id: name,
    baseUrl: url
  }

  searchStore.addSearchEngine(data)
  if (!search.value.useSearchEngines.includes(name)) search.value.useSearchEngines.push(name)
  addEngineState.show = false
}

/**
 * 删除自定义引擎时同步移除可用列表中的记录
 */
function deleteSearchEngine(id: string) {
  searchStore.deleteSearchEngine(id)
  search.value.useSearchEngines = search.value.useSearchEngines.filter(item => item !== id)
}
</script>

<style>
.engine-list {
  max-height: min(480px, calc(100vh - 160px));
  overflow-y: auto;
  overscroll-behavior-y: contain;
}

.engine-list > li {
  padding: 13px 12px;
  transition: background-color 0.2s ease;
}

.engine-list > li:hover {
  background: var(--hover-color);
}

.engine-list > li.current {
  background: color-mix(in srgb, var(--primary-color) 8%, transparent);
}

.engine-current {
  color: color-mix(in srgb, var(--primary-color) 75%, var(--title-color));
}

/* 保留横版标志的比例，深色主题下仍使用浅色底 */
.engine-logo {
  width: 80px;
  height: 44px;
  border-radius: 10px;
  background: #fff;
  box-shadow: inset 0 0 0 1px rgb(15 23 42 / 8%);
}

@media (max-width: 520px) {
  .engine-list > li {
    gap: 8px;
    padding: 10px 4px;
  }

  .engine-logo {
    width: 56px;
    height: 36px;
  }
}
</style>
