<script setup lang="ts">
import type { PanelId } from '../composables/useAppPanels'

/**
 * 페이지 내용을 패널로 보냄 (page meta 에 panels.<to>.teleport: true 필요)
 *   <AppPanelTeleport to="left"> ... </AppPanelTeleport>
 * - 브라우저에서만 그려짐 (서버 렌더에는 없음)
 */
const props = defineProps<{ to: PanelId }>()

const target = usePanelTargets().target(props.to)
</script>

<template>
  <ClientOnly>
    <Teleport
      v-if="target"
      :to="target"
    >
      <slot />
    </Teleport>
  </ClientOnly>
</template>
