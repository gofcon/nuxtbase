<script setup lang="ts">
/**
 * sidebar 틀 (앱 공통): header / body(스크롤) / footer
 * - 내용은 슬롯으로 받음 → 메뉴형 앱은 AppSidebarMenu, 그 외(트리, 필터 등)는 자체 컴포넌트
 * - collapsed(아이콘만 표시) 상태를 슬롯 props 로 전달
 */
defineProps<{
  /** 좁은 모드 (아이콘만 표시) */
  collapsed?: boolean
}>()

defineSlots<{
  header?: (props: { collapsed: boolean }) => unknown
  default?: (props: { collapsed: boolean }) => unknown
  footer?: (props: { collapsed: boolean }) => unknown
}>()
</script>

<template>
  <div class="flex h-full min-h-0 flex-col">
    <div
      v-if="$slots.header"
      class="shrink-0 border-b border-default p-2"
    >
      <slot
        name="header"
        :collapsed="collapsed"
      />
    </div>

    <!-- 아이콘 모드 폭 = p-2(8) + 아이콘 링크(32) + p-2(8) = 48px = app.config panels.left.minSize -->
    <div class="min-h-0 flex-1 overflow-y-auto p-2">
      <slot :collapsed="collapsed" />
    </div>

    <div
      v-if="$slots.footer"
      class="shrink-0 border-t border-default p-2"
    >
      <slot
        name="footer"
        :collapsed="collapsed"
      />
    </div>
  </div>
</template>
