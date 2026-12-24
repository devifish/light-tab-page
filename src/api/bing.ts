import axios from "@/plugins/axios"

const BASE_URL = "https://cn.bing.com"

/**
 * 每日壁纸不可用时保留页面默认背景
 */
export async function getDailyWallpaperUrl(n: number = 1) {
  try {
    const { data } = await axios.get<{ images: { url: string }[] }>("/HPImageArchive.aspx", {
      baseURL: BASE_URL,
      params: {
        format: "js",
        idx: 0,
        n,
        mkt: "zh-CN"
      }
    })

    const url = data.images?.[0]?.url
    return url ? BASE_URL + url : null
  } catch {
    return null
  }
}
