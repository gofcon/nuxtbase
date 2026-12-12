<script setup lang="ts">
/**
 * 랜딩 페이지 layout: 패널 없음, header 의 패널 컨트롤러 없음 (app.config header.noControllerLayouts)
 * - 사용: definePageMeta({ layout: 'landing' })
 * - header / footer 는 app.vue. main 은 문서 전체 스크롤
 */
</script>

<template>
  <div class="flex-1">
    <slot />
  </div>
</template>
