import { onScopeDispose, ref } from "vue"

/**
 * Reactive Media Query.
 *
 * @see https://vueuse.org/useMediaQuery
 * @param query
 * @param options
 */
export function useMediaQuery(query: string) {
  if (!window) return ref(false)

  const mediaQuery = window.matchMedia(query)
  const matches = ref(mediaQuery.matches)

  const handler = (event: MediaQueryListEvent) => {
    matches.value = event.matches
  }

  mediaQuery.addEventListener("change", handler)

  // 页面级主题监听跟随页面销毁，组件内使用时跟随作用域清理
  onScopeDispose(() => {
    mediaQuery.removeEventListener("change", handler)
  }, true)
  return matches
}

export function usePreferredDark() {
  return useMediaQuery("(prefers-color-scheme: dark)")
}
