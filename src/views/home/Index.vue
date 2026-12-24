<template>
  <main
    class="home relative isolate"
    :class="{
      'search-center': setting.layout.align === AlignType.searchCenter,
      'overall-center': setting.layout.align === AlignType.overallCenter,
      'home-gradient': !hasWallpaper
    }"
  >
    <div class="search">
      <Search />
    </div>

    <div v-if="setting.topSite.enable" class="top-site-wrap" :style="gridStyle">
      <TopSite />
    </div>

    <button
      class="settings-trigger icon-btn fixed"
      :aria-label="t('common.settings')"
      :title="t('common.settings')"
      aria-haspopup="dialog"
      @click="settingVisible = true"
    >
      <i class="i-ant-design-setting-outlined" aria-hidden="true"></i>
    </button>
    <Setting v-if="settingVisible" v-model:show="settingVisible" />

    <div v-if="hasWallpaper" class="wallpaper fixed inset-0 overflow-hidden">
      <Wallpaper />
    </div>
  </main>
</template>

<script lang="ts" setup vapor>
import { computed, ref } from "vue"
import { useSettingStore } from "@/store"
import { useI18n } from "@/plugins/i18n"
import { AlignType, BackgroundType } from "@/types/setting"
import { toPixel } from "@/utils/format"
import Setting from "@/views/setting/Index.vue"
import Search from "./Search.vue"
import TopSite from "./TopSite.vue"
import Wallpaper from "./Wallpaper.vue"

const { t } = useI18n()
const setting = useSettingStore()
const settingVisible = ref(false)

// 按壁纸类型切换背景，避免图片加载期间先绘制渐变
const hasWallpaper = computed(() => setting.background.type !== BackgroundType.None)

// 按配置固定导航网格尺寸，避免同步网站时搜索框跳动
const gridStyle = computed(() => {
  const { col, row, gap, boardSize } = setting.topSite
  return {
    "--columns": col,
    "--rows": row,
    "--gap": toPixel(gap),
    "--board-size": toPixel(boardSize)
  }
})
</script>

<style>
.home {
  min-height: 100%;
  padding-inline: clamp(16px, 4vw, 48px);
  row-gap: 36px;
}

.home-gradient {
  background: radial-gradient(
    ellipse 64% 56% at 50% 36%,
    color-mix(in srgb, var(--primary-color) 5%, transparent),
    transparent
  );
}

.search-center {
  display: grid;
  grid-template-rows: minmax(max-content, 50vh) auto;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  justify-items: center;
  padding-bottom: 32px;
}

.search-center .search {
  align-self: end;
  padding-top: 64px;
}

.overall-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-block: 72px;
}

.search {
  width: min(680px, 100%);
}

.top-site-wrap {
  --cell-size: 100px;
  --row-height: max(108px, var(--board-size) + 36px);
  width: min(100%, (var(--cell-size) + var(--gap)) * var(--columns) - var(--gap));
  min-height: calc((var(--row-height) + var(--gap)) * var(--rows) - var(--gap));
}

.home .settings-trigger {
  top: 24px;
  right: 24px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
}

.settings-trigger i {
  width: 20px;
  height: 20px;
  transition: transform 0.25s;
}

.settings-trigger:hover i {
  transform: rotate(40deg);
}

.wallpaper {
  z-index: -1;
  pointer-events: none;
}
</style>
