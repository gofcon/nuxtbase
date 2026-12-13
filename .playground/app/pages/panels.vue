<script setup lang="ts">
// 데모: 페이지별 패널 설정
// - left: 들어올 때 닫힌 상태 (이 페이지에서 열고 닫은 상태는 cookie 에 저장 안 됨)
//   내용은 이 페이지에서 Teleport (teleport: true + <AppPanelTeleport to="left">) → 페이지 상태(count)를 그대로 씀
// - right: 내용을 전역 컴포넌트로 지정, 이 페이지에서는 420px 로 시작하고 600px 까지 (드래그한 크기는 저장 안 됨)
// - bottom: 이 페이지에서는 없앰 (컨트롤러, 단축키 Ctrl+J 도 동작 안 함)
definePageMeta({
  layout: 'workspace',
  panels: {
    left: { open: false, teleport: true },
    right: { component: 'DemoDetailPanel', size: 420, maxSize: 600 },
    bottom: false
  }
})

const count = ref(0)
</script>

<template>
  <div class="p-4">
    <p>Panels demo</p>
    <UButton
      class="mt-2"
      size="sm"
      :label="`count: ${count}`"
      @click="count++"
    />

    <AppPanelTeleport to="left">
      <div class="p-4 text-sm">
        <p class="font-semibold text-highlighted">
          Teleport 로 보낸 left 패널
        </p>
        <p class="mt-1 text-muted">
          페이지의 count: {{ count }}
        </p>
      </div>
    </AppPanelTeleport>
  </div>
</template>
