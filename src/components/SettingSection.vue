<template>
  <section class="setting-section min-w-0 rounded-18px bg-surface p-18px">
    <h3 class="flex items-center gap-10px text-16px font-semibold">
      <span class="flex-center h-30px w-30px rounded-9px" aria-hidden="true">
        <i :class="props.icon" />
      </span>
      {{ props.title }}
    </h3>
    <slot />
  </section>
</template>

<script lang="ts" setup vapor>
interface SettingSectionProps {
  title: string
  icon: string
}

const props = defineProps<SettingSectionProps>()
</script>

<style>
.setting-section {
  border: 1px solid var(--border-color);
  box-shadow: 0 2px 6px rgb(15 23 42 / 3%);
}

.setting-section > h3 {
  margin: 0 0 16px;
  color: var(--title-color);
}

.setting-section > h3 > span {
  color: var(--setting-accent);
  background: var(--setting-tint);
}
</style>
