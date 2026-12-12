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
  </div>
</template>
