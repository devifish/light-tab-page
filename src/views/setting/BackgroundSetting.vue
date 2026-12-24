<template>
  <SettingOptions
    :model-value="wallpaperType"
    name="wallpaper"
    :label="t('background.wallpaper.setting')"
    :options="wallpapers"
    @update:model-value="changeBackgroundType"
  />

  <SettingItem
    v-if="background.type === BackgroundType.Local"
    :label="t('background.wallpaper.upload')"
  >
    <button
      class="background-uploader flex-center w-full"
      :aria-label="t('background.wallpaper.upload')"
      @click="wallpaperFile?.click()"
      @dragover.prevent
      @drop.prevent="uploadBackgroundImage($event.dataTransfer?.files[0])"
    >
      <img v-if="background.url" :src="background.url" alt="" class="h-full w-full object-cover" />
      <i v-else class="i-ant-design-plus-outlined" />
    </button>
    <input ref="wallpaperFile" type="file" accept="image/*" hidden @change="selectWallpaper" />
    <div v-if="uploadFailed" role="alert" class="text-danger mt-6px">
      {{ t("background.wallpaper.uploadFailed") }}
    </div>
  </SettingItem>

  <template v-if="background.type !== BackgroundType.None">
    <SettingRange v-model="background.blur" :label="t('background.blur')" :max="48" unit="px" />
    <SettingRange
      v-model="background.maskOpacity"
      :label="t('background.maskOpacity')"
      :max="1"
      :step="0.01"
      unit="%"
    />
    <SettingSwitch v-model="background.autoOpacity" :label="t('background.wallpaperDark')" />
  </template>
</template>

<script lang="ts" setup vapor>
import { ref } from "vue"
import { storeToRefs } from "pinia"
import { BackgroundType } from "@/types/setting"
import { isExtension, Permis, requestPermissions } from "@/plugins/extension"
import { useSettingStore } from "@/store"
import { useI18n } from "@/plugins/i18n"
import SettingItem from "@/components/SettingItem.vue"
import SettingOptions from "@/components/SettingOptions.vue"
import SettingRange from "@/components/SettingRange.vue"
import SettingSwitch from "@/components/SettingSwitch.vue"

const { t } = useI18n()
const store = useSettingStore()
const { background } = storeToRefs(store)
const wallpapers = [
  { labelKey: "background.wallpaper.none", value: BackgroundType.None },
  { labelKey: "background.wallpaper.local", value: BackgroundType.Local },
  { labelKey: "background.wallpaper.bing", value: BackgroundType.Bing, disabled: !isExtension }
]
const wallpaperType = ref(background.value.type ?? BackgroundType.None)
const wallpaperFile = ref<HTMLInputElement>()
const uploadFailed = ref(false)

/**
 * 授权后再切换，避免提前请求 Bing 壁纸
 */
async function changeBackgroundType(type: BackgroundType) {
  wallpaperType.value = type
  if (type === BackgroundType.Bing) {
    const granted = await requestPermissions(Permis.bing)
    if (!granted) {
      wallpaperType.value = background.value.type ?? BackgroundType.None
      return
    }
  }

  uploadFailed.value = false
  background.value.type = type
}

/**
 * 清空文件选择，允许用户再次选择相同图片
 */
function selectWallpaper(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ""
  uploadBackgroundImage(file)
}

/**
 * 拖放和文件选择共用本地壁纸存储
 */
async function uploadBackgroundImage(file?: File) {
  if (!file) return

  uploadFailed.value = false
  try {
    await store.uploadBackgroundImage(file)
  } catch {
    uploadFailed.value = true
  }
}
</script>

<style>
.background-uploader {
  height: 128px;
  padding: 0;
  border: 1px dashed var(--border-color);
  border-radius: 12px;
  overflow: hidden;
  background: var(--hover-color);
  color: var(--muted-color);
  cursor: pointer;
}

.background-uploader:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}
</style>
