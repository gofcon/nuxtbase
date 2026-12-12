<script setup lang="ts">
// left | (main | right) / bottom 중첩 splitter layout
definePageMeta({
  layout: 'workspace'
})

const _scripts = [
  {
    command: 'pnpm dev',
    description: 'Start the dev server'
  },
  {
    command: 'pnpm build',
    description: 'Build for production'
  },
  {
    command: 'pnpm typecheck',
    description: 'Check types with vue-tsc'
  }
]
</script>

<template>
  <div>
    <p>KICS</p>

    <!-- 데모: 이 페이지에서만 header 오른쪽에 버튼 추가 -->
    <ClientOnly>
      <Teleport to="#header-actions">
        <UButton
          label="저장"
          icon="i-lucide-save"
          size="sm"
          color="neutral"
          variant="subtle"
        />
      </Teleport>
    </ClientOnly>
  </div>
</template>
