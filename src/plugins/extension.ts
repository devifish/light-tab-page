import { browser, type Browser } from "@wxt-dev/browser"

// Firefox 支持在读取常用网站时同时返回缓存的图标
declare module "@wxt-dev/browser" {
  namespace Browser.topSites {
    interface MostVisitedURL {
      favicon?: string
    }

    function get(options: { includeFavicon: boolean }): Promise<MostVisitedURL[]>
  }
}

type Permissions = Browser.permissions.Permissions

// Vite 开发页没有扩展上下文
export const isExtension = !!browser?.runtime?.id
const isFirefox = isExtension && browser.runtime.getURL("/").startsWith("moz-extension:")

export const Permis: Record<string, Permissions> = {
  bing: { origins: ["https://cn.bing.com/"] },
  suggestion: {
    origins: [
      "https://suggestion.baidu.com/",
      "https://api.bing.com/",
      "https://suggestqueries.google.com/"
    ]
  },
  topSite: { permissions: ["topSites"] }
}

/**
 * 在用户操作中直接请求权限，避免 Firefox 在异步查询后丢失用户手势
 */
export async function requestPermissions(permis: Permissions): Promise<boolean> {
  if (!isExtension) return false

  try {
    return await browser.permissions.request(permis)
  } catch {
    // 已在清单中声明的站点权限可能无法重复申请，以实际授权状态为准
    return browser.permissions.contains(permis).catch(() => false)
  }
}

/**
 * 同步常用网站时只读取浏览器缓存的图标，避免向历史站点发起请求
 * 未授权或读取失败时返回 null，区分浏览器确实没有常用网站的情况
 */
export async function getBrowserTopSites() {
  if (!isExtension || !browser.topSites) return null

  try {
    const granted = await browser.permissions.contains(Permis.topSite)
    if (!granted) return null

    if (isFirefox) {
      return await browser.topSites.get({ includeFavicon: true })
    }

    const sites = await browser.topSites.get()
    return sites.map(item => ({ ...item, favicon: getFavicon(item.url) }))
  } catch (error) {
    console.warn("读取常用网站失败", error)
    return null
  }
}

/**
 * Chromium 使用扩展图标接口，Firefox 和普通网页手动添加时使用站点图标
 */
export function getFavicon(url: string) {
  if (!isExtension || isFirefox) {
    const urlObj = new URL(url)
    return `${urlObj.origin}/favicon.ico`
  }

  const faviconUrl = new URL(browser.runtime.getURL("/_favicon/"))
  faviconUrl.searchParams.set("pageUrl", url)
  faviconUrl.searchParams.set("size", "128")
  return faviconUrl.toString()
}
