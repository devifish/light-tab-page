<template>
  <dialog
    ref="dialog"
    class="modal"
    :class="{ drawer: props.drawer }"
    :style="{ width: toPixel(props.width) }"
    :aria-label="props.title"
    @click.self="dialog?.close()"
    @close="onClose"
  >
    <div v-if="show" class="modal-content flex flex-col">
      <header class="modal-header flex items-center justify-between">
        <h2>{{ props.title }}</h2>
        <button
          class="icon-btn"
          type="button"
          :aria-label="t('common.close')"
          @click="dialog?.close()"
        >
          <i class="i-ant-design-close-outlined" aria-hidden="true"></i>
        </button>
      </header>
      <div class="modal-body overflow-y-auto">
        <slot />
      </div>
      <footer class="modal-actions flex justify-end gap-10px">
        <slot name="action" />
      </footer>
    </div>
  </dialog>
</template>

<script lang="ts" setup vapor>
import { ref, watchPostEffect } from "vue"
import { useI18n } from "@/plugins/i18n"
import { toPixel } from "@/utils/format"
import "@/style/form.css"

interface ModalProps {
  title: string
  width?: number
  drawer?: boolean
}

const props = withDefaults(defineProps<ModalProps>(), { width: 446 })
const show = defineModel<boolean>("show", { required: true })
const emit = defineEmits<{ "after-leave": [] }>()
const { t } = useI18n()
const dialog = ref<HTMLDialogElement>()

// 等待表单挂载，由浏览器管理焦点、Esc 及多层对话框
watchPostEffect(() => {
  const element = dialog.value
  if (!element) return
  if (show.value) element.showModal()
  else element.close()
})

/**
 * 原生关闭事件统一处理取消、遮罩点击和表单提交后的状态
 */
function onClose() {
  show.value = false
  emit("after-leave")
}
</script>

<style>
body:has(dialog[open]) {
  overflow: hidden;
}

.modal {
  max-width: calc(100vw - 32px);
  max-height: calc(100dvh - 48px);
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 20px;
  background: var(--surface-color);
  color: var(--text-color);
  box-shadow: var(--shadow);
}

.modal[open] {
  animation: modal-in 0.16s ease-out;
}

.modal::backdrop {
  background: rgb(12 19 34 / 30%);
}

.modal-content {
  max-height: inherit;
  height: 100%;
}

.modal-header {
  padding: 16px 18px 12px 24px;
}

.modal-header h2 {
  margin: 0;
  color: var(--title-color);
  font-size: 18px;
  font-weight: 600;
}

.modal-body {
  padding: 8px 24px;
  overscroll-behavior: contain;
}

.modal-actions {
  padding: 14px 24px 22px;
}

.modal-actions:empty {
  display: none;
}

.modal.drawer {
  max-width: 100vw;
  height: 100dvh;
  max-height: 100dvh;
  margin: 0 0 0 auto;
  border-radius: 0;
  animation-name: drawer-in;
}

.drawer > .modal-content > .modal-header {
  padding-block: 18px;
  border-bottom: 1px solid var(--border-color);
}

.drawer > .modal-content > .modal-body {
  flex: 1;
  padding: 20px;
  background: var(--background-color);
}

@keyframes modal-in {
  from {
    opacity: 0;
    transform: translateY(6px) scale(0.98);
  }
}

@keyframes drawer-in {
  from {
    transform: translateX(100%);
  }
}
</style>
