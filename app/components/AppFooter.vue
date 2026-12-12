<script setup lang="ts">
const appConfig = useAppConfig()
const year = new Date().getFullYear()
</script>

<template>
  <UFooter :ui="{ root: 'border-t border-default', container: 'py-4 lg:py-4' }">
    <template #left>
      <p class="text-sm text-muted">
        © {{ year }} {{ appConfig.footer.copyright }}. All rights reserved.
      </p>
    </template>

    <template #right>
      <slot name="right" />
    </template>
  </UFooter>
</template>
