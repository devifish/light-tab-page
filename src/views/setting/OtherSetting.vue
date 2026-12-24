<template>
  <SettingItem :label="t('other.lang')" horizontal>
    <select v-model="lang" class="field" :aria-label="t('other.lang')">
      <option value="auto">{{ t("common.auto") }}</option>
      <option v-for="locale in availableLocales" :key="locale" :value="locale">
        {{ t("lang", {}, { locale }) }}
      </option>
    </select>
  </SettingItem>

  <SettingItem :label="t('other.backup.text')">
    <div class="flex gap-12px">
      <button class="btn flex-1" @click="settingStore.exportSetting()">
        <i class="i-ant-design-download-outlined" />
        {{ t("other.backup.export") }}
      </button>
      <button class="btn flex-1" @click="backupFile?.click()">
        <i class="i-ant-design-upload-outlined" />
        {{ t("other.backup.import") }}
      </button>
      <input
        ref="backupFile"
        type="file"
        accept="application/json"
        hidden
        @change="importBackupFile"
      />
    </div>
  </SettingItem>
</template>

<script lang="ts" setup vapor>
import { ref } from "vue"
import { storeToRefs } from "pinia"
import { useSettingStore } from "@/store"
import { useI18n } from "@/plugins/i18n"
import SettingItem from "@/components/SettingItem.vue"

const { t, availableLocales } = useI18n()
const settingStore = useSettingStore()
const { lang } = storeToRefs(settingStore)
const backupFile = ref<HTMLInputElement>()

/**
 * 读取本地配置，导入成功后重新加载设置
 */
async function importBackupFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  input.value = ""
  try {
    await settingStore.importSetting(file)
    location.reload()
  } catch (error) {
    console.error(error)
  }
}
</script>
