import dayjs from "dayjs"
import relativeTime from "dayjs/plugin/relativeTime"
import { useI18n } from "./i18n"
import "dayjs/locale/zh-cn"
import "dayjs/locale/zh-tw"
import "dayjs/locale/en"

dayjs.extend(relativeTime)

/**
 * 弹窗和导航设置中的相对时间跟随当前语言切换
 */
export default function localDate(timestamp?: number) {
  const { locale } = useI18n()
  return dayjs(timestamp).locale(locale.value.toLowerCase())
}
