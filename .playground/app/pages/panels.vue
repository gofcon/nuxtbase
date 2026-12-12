<script setup lang="ts">
// 데모: 페이지별 패널 설정
// - left: 들어올 때 닫힌 상태 (이 페이지에서 열고 닫은 상태는 cookie 에 저장 안 됨)
// - right: 내용을 전역 컴포넌트로 지정
// - bottom: 이 페이지에서는 없앰 (컨트롤러, 단축키 Ctrl+J 도 동작 안 함)
definePageMeta({
  layout: 'workspace',
  panels: {
    left: { open: false },
    right: { component: 'DemoDetailPanel' },
    bottom: false
  }
})
</script>

<template>
  <div class="p-4">
    <p>Panels demo</p>
  </div>
</template>
