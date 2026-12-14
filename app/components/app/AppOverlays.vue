<script setup lang="ts">
/**
 * 앱 전체에 한 번만 두는 요소 (공통 모달, 확인 창 등). layer 기본은 비어 있음
 * - app.vue 의 UApp 안, 화면 골격 뒤에 그려짐
 * - 앱에서 같은 이름(app/components/AppOverlays.vue 또는 app/components/app/AppOverlays.vue)으로 만들면 덮어씀 → 앱이 app.vue 를 따로 두지 않아도 됨
 */
</script>

<template>
  <span class="hidden" />
</template>
