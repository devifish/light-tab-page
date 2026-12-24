<template>
  <div :style="boardStyle">
    <transition-group
      class="top-site-grid grid"
      :class="{ 'with-wallpaper': settingStore.background.url }"
      name="flip-list"
      tag="ul"
    >
      <li
        v-for="(item, index) in topSites"
        :key="item.url"
        class="top-site-item"
        :class="{ 'opacity-0': data.currentDrag === index }"
        :title="item.title"
      >
        <div class="site-tile" :class="{ 'shake-active': data.editStatus }">
          <button
            class="site-button"
            :aria-label="item.title"
            draggable="true"
            @click="openPage(item.url)"
            @contextmenu.prevent.stop="openEditStatus"
            @dragstart="onDragIcon(DragType.start, index)"
            @dragenter="onDragIcon(DragType.enter, index)"
            @dragover.prevent
            @dragend="onDragIcon(DragType.end, index)"
          >
            <Icon
              class="pointer-events-none h-full w-full"
              :text-icon="item.textIcon"
              :src="item.icon"
              :title="item.title"
              :size="iconSize"
            />
          </button>
          <transition name="scale">
            <button
              v-if="data.editStatus"
              class="site-delete"
              :aria-label="t('common.delete') + ' ' + item.title"
              @click.stop="topSiteStore.deleteTopSite(index)"
            >
              <i class="i-ant-design-close-outlined"></i>
            </button>
          </transition>
        </div>
        <span class="site-title truncate">{{ item.title }}</span>
      </li>

      <li
        v-if="topSites.length < topSiteSetting.col * topSiteSetting.row && !data.editStatus"
        key="add"
        class="top-site-item"
      >
        <button
          class="site-tile site-button"
          :aria-label="t('topsite.add')"
          @click="data.showAddModal = true"
        >
          <i class="i-ant-design-plus-outlined"></i>
        </button>
        <span class="site-title truncate">{{ t("topsite.add") }}</span>
      </li>
    </transition-group>

    <Modal v-model:show="data.showAddModal" :title="t('topsite.add')">
      <form id="add-top-site" class="grid gap-14px" @submit.prevent="onSaveCustomTopSite">
        <label class="form-item">
          {{ t("topsite.title") }}
          <input v-model.trim="topSite.title" class="field" required pattern=".*\S.*" autofocus />
        </label>
        <label class="form-item">
          {{ t("topsite.url") }}
          <input
            v-model="topSite.url"
            class="field"
            required
            placeholder="example.com"
            :aria-invalid="invalidUrl"
            @input="invalidUrl = false"
          />
        </label>
        <div v-if="invalidUrl" class="text-danger" role="alert">{{ t("topsite.invalidUrl") }}</div>
        <label class="form-item">
          {{ t("topsite.autoIcon") }}
          <input v-model="topSite.autoIcon" type="checkbox" class="switch" />
        </label>
        <label v-if="!topSite.autoIcon" class="form-item">
          {{ t("topsite.textIcon") }}
          <input v-model="topSite.textIcon" type="checkbox" class="switch" />
        </label>
        <label v-if="!topSite.autoIcon && !topSite.textIcon" class="form-item">
          {{ t("topsite.icon") }}
          <input v-model.trim="topSite.icon" class="field" type="url" placeholder="https://" />
        </label>
      </form>
      <template #action>
        <button class="btn" @click="data.showAddModal = false">{{ t("common.cancel") }}</button>
        <button class="btn primary" type="submit" form="add-top-site">{{ t("common.save") }}</button>
      </template>
    </Modal>
  </div>
</template>

<script lang="ts" setup vapor>
import { computed, onBeforeMount, onBeforeUnmount, reactive, ref } from "vue"
import { DragType, type SortData, type TopSiteItem } from "@/types"
import { OpenPageTarget } from "@/types/search"
import { useSettingStore } from "@/store"
import useTopSiteStore from "@/store/top-site"
import { useI18n } from "@/plugins/i18n"
import { getFavicon } from "@/plugins/extension"
import { toPixel } from "@/utils/format"
import { storeToRefs } from "pinia"
import Icon from "@/components/Icon.vue"
import Modal from "@/components/Modal.vue"

const { t } = useI18n()
const settingStore = useSettingStore()
const topSiteStore = useTopSiteStore()
const { topSite: topSiteSetting } = storeToRefs(settingStore)
const topSites = computed(() => topSiteStore.getCurrentTopSites)

// 缩小底板时保留用户配置，放大后恢复原来的图标和圆角
const iconSize = computed(() => {
  const { iconSize, boardSize } = topSiteSetting.value
  return Math.min(iconSize, boardSize)
})
const boardStyle = computed(() => {
  const { boardColor, boardOpacity, boardRadius, boardSize } = topSiteSetting.value
  const radius = Math.min(boardRadius, boardSize / 2)
  return {
    "--board-color": boardColor,
    "--board-opacity": boardOpacity,
    "--board-radius": toPixel(radius)
  }
})

const data = reactive({
  currentDrag: -1,
  editStatus: false,
  showAddModal: false
})

const invalidUrl = ref(false)
const defaultTopSite = {
  title: "",
  url: "",
  icon: "",
  textIcon: false,
  autoIcon: true
}
const topSite = reactive({ ...defaultTopSite })

/**
 * 缺少协议时默认使用 HTTPS，让表单校验、图标获取和页面跳转使用同一地址
 */
function normalizeTopSiteUrl(value: string) {
  let url = value.trim()
  if (!url) return ""

  if (url.startsWith("//")) {
    url = `https:${url}`
  } else if (!/^[a-z]+:\/\//i.test(url)) {
    url = `https://${url}`
  }

  try {
    const parsed = new URL(url)
    if (!["http:", "https:", "ftp:"].includes(parsed.protocol)) return ""
    return parsed.href
  } catch {
    return ""
  }
}

function openPage(url: string) {
  window.open(url, OpenPageTarget.Blank)
}

function openEditStatus() {
  data.editStatus = true
  window.addEventListener("click", closeEditStatus)
}

function closeEditStatus() {
  data.editStatus = false
  window.removeEventListener("click", closeEditStatus)
}

/**
 * 只响应导航栏内部的拖动，进入目标图标时同步调整排序
 */
function onDragIcon(type: DragType, index: number) {
  switch (type) {
    case DragType.start:
      data.currentDrag = index
      openEditStatus()
      return
    case DragType.enter:
      if (data.currentDrag < 0 || data.currentDrag === index) return
      const sortData: SortData = {
        from: data.currentDrag,
        to: index
      }

      topSiteStore.sortTopSites(sortData)
      data.currentDrag = index
      return
    case DragType.end:
      data.currentDrag = -1
      return
  }
}

/**
 * 地址允许省略协议，图标按当前选中的模式保存
 */
function onSaveCustomTopSite() {
  const url = normalizeTopSiteUrl(topSite.url)
  invalidUrl.value = !url
  if (!url) return

  const customData: TopSiteItem = {
    title: topSite.title,
    url,
    icon: topSite.icon,
    textIcon: topSite.textIcon,
    custom: true
  }

  if (topSite.autoIcon) {
    customData.icon = getFavicon(url)
    customData.textIcon = false
  } else if (topSite.textIcon) {
    customData.icon = undefined
  }
  topSiteStore.addTopSite(customData)

  // 重置已隐藏的图标字段
  data.showAddModal = false
  Object.assign(topSite, defaultTopSite)
}

onBeforeMount(() => {
  if (!topSiteStore.lastUpdateTime) topSiteStore.syncBrowserTopSites()
})
onBeforeUnmount(closeEditStatus)
</script>

<style>
.top-site-grid {
  grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--cell-size)), 1fr));
  grid-template-rows: repeat(var(--rows), var(--row-height));
  grid-auto-rows: var(--row-height);
  gap: var(--gap);
}

.top-site-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 0;
}

.site-tile {
  position: relative;
  width: var(--board-size);
  height: var(--board-size);
}

.site-tile.shake-active {
  animation: shake 0.3s infinite;
}

.site-button {
  display: grid;
  place-items: center;
  position: relative;
  padding: 0;
  border: 0;
  border-radius: var(--board-radius);
  color: var(--text-color);
  background: transparent;
  cursor: pointer;
  transition: transform 0.18s ease;
}

.site-tile .site-button {
  width: 100%;
  height: 100%;
}

.site-button::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--board-color);
  opacity: var(--board-opacity);
  box-shadow: 0 3px 12px rgb(15 23 42 / 10%), inset 0 0 0 1px var(--border-color);
}

[data-theme="dark"] .site-button::before {
  background: var(--surface-color);
}

.site-button:hover {
  transform: translateY(-3px);
}

.site-button > i {
  position: relative;
  width: min(24px, var(--board-size));
  height: min(24px, var(--board-size));
}

.site-delete {
  display: grid;
  place-items: center;
  position: absolute;
  z-index: 2;
  top: -7px;
  right: -7px;
  width: 20px;
  height: 20px;
  padding: 0;
  border-radius: 50%;
  border: 2px solid var(--surface-color);
  color: white;
  background: var(--danger-color);
  cursor: pointer;
}

.site-delete > i {
  width: 11px;
  height: 11px;
}

.site-title {
  max-width: 100%;
  font-size: 12px;
  line-height: 20px;
  user-select: none;
}

.with-wallpaper .site-title {
  padding: 0 7px;
  border-radius: 10px;
  background: rgb(0 0 0 / 48%);
  color: white;
}
</style>
