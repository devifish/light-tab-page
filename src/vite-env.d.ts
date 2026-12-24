/// <reference types="vite/client" />

declare module "@intlify/unplugin-vue-i18n/messages" {
  import type { I18nOptions } from "petite-vue-i18n"

  const messages: I18nOptions["messages"]
  export default messages
}

interface ImportMetaEnv {
  readonly npm_package_name: string
  readonly npm_package_version: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
