import { defineConfig } from "vite"
import { resolve } from "node:path"
import vue from "@vitejs/plugin-vue"
import { viteBuildManifest } from "./script/build-manifest.ts"
import UnoCSS from "unocss/vite"
import VueI18nPlugin from "@intlify/unplugin-vue-i18n/vite"
import manifest from "./manifest.config.ts"

export default defineConfig(({ mode }) => {
  const isDevMode = mode === "development"

  return {
    envPrefix: ["APP_", "npm_package_name", "npm_package_version"],
    define: {
      __VUE_OPTIONS_API__: false
    },
    resolve: {
      alias: {
        "@": resolve(import.meta.dirname, "src")
      }
    },
    build: {
      minify: !isDevMode,
      sourcemap: isDevMode,
      rolldownOptions: {
        output: {
          chunkFileNames: "js/[name]-[hash].js",
          entryFileNames: "js/[name]-[hash].js",
          assetFileNames: info =>
            info.names.some(name => name.endsWith(".css"))
              ? "css/[name]-[hash][extname]"
              : "assets/[name]-[hash][extname]"
        }
      }
    },
    plugins: [
      UnoCSS(),
      vue(),
      VueI18nPlugin({
        include: resolve(import.meta.dirname, "src/locales/**"),
        module: "petite-vue-i18n",
        dropMessageCompiler: true
      }),
      viteBuildManifest(manifest)
    ]
  }
})
