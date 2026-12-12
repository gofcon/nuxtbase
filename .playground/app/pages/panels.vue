<script setup lang="ts">
// 데모: 페이지별 패널 설정
// - left: 들어올 때 닫힌 상태 (이 페이지에서 열고 닫은 상태는 cookie 에 저장 안 됨)
// - right: 내용을 전역 컴포넌트로 지정, 이 페이지에서는 420px 로 시작하고 600px 까지 (드래그한 크기는 저장 안 됨)
// - bottom: 이 페이지에서는 없앰 (컨트롤러, 단축키 Ctrl+J 도 동작 안 함)
definePageMeta({
  layout: 'workspace',
  panels: {
    left: { open: false },
    right: { component: 'DemoDetailPanel', size: 420, maxSize: 600 },
    bottom: false
  }
})
</script>

<template>
  <div class="p-4">
    <p>Panels demo</p>
  </div>
</template>
