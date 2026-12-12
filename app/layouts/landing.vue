<script setup lang="ts">
/**
 * 랜딩 페이지 layout: header / main / footer (left·right 패널 없음, 컨트롤러 없음)
 * - 사용: definePageMeta({ layout: 'landing' })
 * - main 은 문서 전체 스크롤 (패널 layout 처럼 화면 높이에 고정하지 않음)
 */
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <AppHeader :controllers="false" />

    <UMain class="flex-1">
      <slot />
    </UMain>

    <AppFooter />
  </div>
</template>
