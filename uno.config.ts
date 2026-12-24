import { defineConfig, presetIcons, presetWind3 } from "unocss"

export default defineConfig({
  presets: [
    presetWind3(),
    presetIcons({
      extraProperties: {
        display: "inline-block",
        "vertical-align": "middle"
      }
    })
  ],
  theme: {
    colors: {
      primary: "var(--primary-color)",
      surface: "var(--surface-color)",
      content: "var(--text-color)",
      muted: "var(--muted-color)",
      danger: "var(--danger-color)",
      border: "var(--border-color)",
      hover: "var(--hover-color)"
    }
  },
  shortcuts: {
    "flex-center": "flex items-center justify-center"
  }
})
