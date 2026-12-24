import { fallbackWithLocaleChain, resolveValue } from "@intlify/core-base"
import { createI18n, registerLocaleFallbacker } from "petite-vue-i18n"
import messages from "@intlify/unplugin-vue-i18n/messages"

// 保留嵌套词条和区域语言回退，例如 en-US 使用 en
registerLocaleFallbacker(fallbackWithLocaleChain)
const i18n = createI18n({
  legacy: false,
  messageResolver: resolveValue,
  locale: navigator.language,
  fallbackLocale: "zh-CN",
  missingWarn: false,
  fallbackWarn: false,
  messages
})

/**
 * 所有页面共用全局词典，避免依赖虚拟 DOM 组件实例
 */
export function useI18n() {
  return i18n.global
}
