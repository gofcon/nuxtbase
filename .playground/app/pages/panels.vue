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
    <GIconText
      as="h2"
      icon="i-lucide-columns-3"
      class="flex text-lg font-bold"
      label="Panels demo"
      label-class="sr-only sm:not-sr-only"
    />
    <UButton
      class="mt-2"
      size="sm"
      :label="`count: ${count}`"
      @click="count++"
    />

    <AppPanelTeleport to="left">
      <div class="p-4 text-sm">
        <GIconText
          as="h3"
          icon="i-lucide-panel-left"
          icon-class="text-primary"
          class="font-semibold text-highlighted"
        >
          {{ $t('demo.teleportTitle') }}
        </GIconText>
        <p class="mt-1 text-muted">
          {{ $t('demo.count', { count }) }}
        </p>
      </div>
    </AppPanelTeleport>
  </div>
</template>
