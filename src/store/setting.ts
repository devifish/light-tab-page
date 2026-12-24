import { defineStore } from "pinia"
import { isEmpty, uuid } from "@/utils/common"
import { createStore, del, get, set } from "idb-keyval"
import { isImageFile } from "@/utils/img"
import { usePreferredDark } from "@/utils/use"
import {
  BackgroundSetting,
  BackgroundType,
  ThemeMode,
  TopSiteSetting,
  LayoutSetting,
  AlignType,
  PopupSettting,
  LanguageType,
  ThemeSetting
} from "@/types/setting"
import { SearchSetting, OpenPageTarget, SearchSuggestion } from "@/types/search"

export interface SettingState {
  lang: LanguageType
  theme: ThemeSetting
  search: SearchSetting
  background: BackgroundSetting
  topSite: TopSiteSetting
  layout: LayoutSetting
  popup: PopupSettting
}

const BACKUP_FILE_MARK = "_MARK_"
const DEFAULT_COLOR = ["#1890ff", "#7FBA00", "#F25022", "#FFB900", "#00A4EF", "#1F1F1F"]
const wallpaperStore = createStore(import.meta.env.npm_package_name, "wallpaper")
const preferredDark = usePreferredDark()

export default defineStore("setting", {
  persist: { omit: ["background.url"] },
  state: (): SettingState => ({
    lang: LanguageType.Auto,
    theme: {
      mode: ThemeMode.Auto,
      primaryColor: "#1890ff",
      colorPalette: []
    },
    background: {
      id: "",
      type: BackgroundType.None,
      url: null,
      blur: 0,
      maskColor: "#000",
      maskOpacity: 0,
      autoOpacity: true
    },
    search: {
      currentEngine: "bing",
      openPageTarget: OpenPageTarget.Blank,
      showEngineIcon: true,
      showEngineSelect: true,
      searchInputRadius: 26,
      useSearchEngines: ["bing", "google", "baidu"],
      suggestion: SearchSuggestion.none
    },
    topSite: {
      enable: false,
      col: 6,
      row: 2,
      gap: 16,
      iconSize: 32,
      boardSize: 64,
      boardRadius: 16,
      boardColor: "#fff",
      boardOpacity: 0.8
    },
    layout: {
      align: AlignType.searchCenter
    },
    popup: {
      current: 0
    }
  }),
  getters: {
    /**
     * 获取当前语言
     * 自动时使用浏览器语言
     *
     * @returns currentLang
     */
    currentLang: ({ lang }) => (lang === LanguageType.Auto ? navigator.language : lang),

    /**
     * 获取当前主题
     * 自动时使用系统主题颜色
     *
     * @returns ThemeMode.Dart | ThemeMode.Light
     */
    currentTheme(): ThemeMode.Dart | ThemeMode.Light {
      const mode = this.theme.mode

      if (mode !== ThemeMode.Auto) return mode
      return preferredDark.value ? ThemeMode.Dart : ThemeMode.Light
    },

    /**
     * 获取基础颜色
     *
     * @returns Array<string>
     */
    primaryColors(): Array<string> {
      const { colorPalette } = this.theme
      if (isEmpty(colorPalette)) {
        return DEFAULT_COLOR
      } else {
        return colorPalette
      }
    }
  },
  actions: {
    /**
     * 上传壁纸
     * @param imageFile
     */
    async uploadBackgroundImage(imageFile: File) {
      if (!isImageFile(imageFile)) throw new Error("这不是一个图片文件")

      // 文件类型匹配也可能无法解码，先确认新图可用再替换旧壁纸
      const bitmap = await createImageBitmap(imageFile)
      bitmap.close()

      const id = uuid()
      const background = this.background

      // 原图保存成功后再清理旧数据
      await set(id, imageFile, wallpaperStore)
      const oldId = background.id
      background.id = id

      if (oldId) await del(oldId, wallpaperStore)
      return id
    },

    /**
     * 读取本地壁纸原图
     */
    getBackgroundImage(id: string) {
      return get<Blob>(id, wallpaperStore)
    },

    /**
     * 导出设置数据
     * 使用JSON格式保存
     */
    exportSetting() {
      const { npm_package_name, npm_package_version } = import.meta.env
      const dataJson = JSON.stringify({
        [BACKUP_FILE_MARK]: npm_package_name,
        ...window.localStorage
      })

      // 使用浏览器原生下载保存备份
      const blob = new Blob([dataJson], { type: "application/json;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `${npm_package_name}_${npm_package_version}.json`
      link.click()

      // 等浏览器开始下载后再释放临时地址
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    },

    /**
     * 导入设置数据
     * 使用JSON格式保存
     */
    async importSetting(file: File) {
      if (!file.type.includes("json")) throw new Error("导入文件不匹配")

      const dataJson = await file.text()
      const data = JSON.parse(dataJson)
      const { npm_package_name } = import.meta.env
      if (data[BACKUP_FILE_MARK] !== npm_package_name) throw new Error("备份文件已损坏")

      for (let item in data) {
        if (item === BACKUP_FILE_MARK) continue
        localStorage.setItem(item, data[item])
      }
    }
  }
})
