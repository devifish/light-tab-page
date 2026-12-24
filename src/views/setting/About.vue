<template>
  <footer>
    <p class="m-0 flex items-center gap-8px">
      <strong>{{ appName }}</strong>
      <span class="tag">v{{ appVersion }}</span>
    </p>

    <ul class="flex flex-wrap gap-14px my-12px">
      <li v-for="(url, name) of social" :key="url">
        <a :href="url" class="inline-flex items-center gap-4px" target="_blank" rel="noopener">
          {{ name }}
          <i class="i-ant-design-link-outlined" />
        </a>
      </li>
    </ul>

    <p class="m-0 text-12px text-muted">
      <a
        class="text-muted"
        href="https://github.com/Devifish/light-tab-page/blob/master/LICENSE"
        target="_blank"
        rel="noopener"
      >
        {{ t("about.license") }}
      </a>
      <br />
      Copyright © 2023 Devifish. All rights reserved.
    </p>
  </footer>
</template>

<script lang="ts" setup vapor>
import { computed } from "vue"
import { useI18n } from "@/plugins/i18n"

const { t } = useI18n()

const appName = import.meta.env.npm_package_name
const appVersion = import.meta.env.npm_package_version

const social = computed<Record<string, string>>(() => ({
  [t("about.projectHome")]: "https://github.com/Devifish/light-tab-page",
  [t("about.changelog")]: "https://github.com/Devifish/light-tab-page/blob/master/CHANGELOG.md",
  [t("about.feedback")]: "https://github.com/Devifish/light-tab-page/issues"
}))
</script>
