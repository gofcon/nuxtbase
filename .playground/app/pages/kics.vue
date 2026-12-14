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

    <!-- 데모: 이 페이지에서만 액션 버튼 추가 (데스크톱 header 오른쪽 / 모바일 footer 바) -->
    <AppActions>
      <UButton
        :label="$t('demo.save')"
        icon="i-lucide-save"
        size="sm"
        color="neutral"
        variant="subtle"
        :ui="{ label: 'sr-only sm:not-sr-only' }"
      />
    </AppActions>
  </div>
</template>
