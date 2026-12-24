<template>
  <div class="fixed inset-0 flex justify-center overflow-auto px-24px" @scroll="onScroll">
    <ul class="w-full max-w-750px pt-96px">
      <template v-for="item in state.searchList" :key="item.url">
        <li v-if="item.title" class="search-result mb-20px p-24px">
          <div class="flex items-center gap-12px">
            <img v-if="item.icon" class="h-32px w-32px rounded-full" :src="item.icon" alt="" />
            <div class="min-w-0">
              <a class="text-20px" :href="item.url" :target="state.openPageTarget">
                {{ item.title }}
              </a>
              <div class="text-muted truncate">{{ item.urlText }}</div>
            </div>
          </div>
          <hr />
          <div class="flow-root">
            <img v-if="item.cover" class="float-left mr-8px w-128px" :src="item.cover" alt="" />
            {{ item.description }}
          </div>
        </li>
      </template>

      <li v-if="state.loading" class="flex h-128px gap-12px pt-24px" aria-busy="true">
        <span class="result-placeholder h-32px w-32px rounded-full"></span>
        <div class="flex-1">
          <div v-for="i in 3" :key="i" class="result-placeholder mb-12px h-16px rounded"></div>
        </div>
      </li>
    </ul>
  </div>
</template>

<script lang="ts" setup vapor>
import { useSettingStore, useSearchStore } from "@/store"
import type { SearchResultData } from "@/types/search"
import { computed, onMounted, reactive } from "vue"

const props = defineProps<{ text: string }>()
const settingStore = useSettingStore()
const searchStore = useSearchStore()
const state = reactive({
  page: 0,
  loading: false,
  searchList: [] as SearchResultData,
  currentRule: computed(() => searchStore.rules[settingStore.search.currentEngine]),
  openPageTarget: computed(() => settingStore.search.openPageTarget)
})

async function loadSearchList() {
  state.loading = true
  try {
    const searchList = await state.currentRule.getSearchList(props.text, state.page)
    state.searchList = state.searchList.concat(searchList)
    state.page += 1
  } finally {
    state.loading = false
  }
}

function onScroll(event: Event) {
  const { scrollHeight, clientHeight, scrollTop } = event.currentTarget as HTMLElement
  if (state.loading || scrollHeight - clientHeight - scrollTop > 1) return
  loadSearchList()
}

onMounted(loadSearchList)
</script>

<style>
.search-result {
  border: 1px solid var(--border-color);
  border-radius: 16px;
  background: var(--surface-color);
}

.search-result a {
  color: var(--primary-color);
}

.result-placeholder {
  background: var(--hover-color);
}
</style>
