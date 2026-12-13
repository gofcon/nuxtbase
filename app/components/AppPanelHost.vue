<script setup lang="ts">
import type { PanelId } from '../composables/useAppPanels'

/**
 * 패널 Teleport 대상 (page meta 의 teleport: true 일 때 layout 이 패널 내용으로 그림)
 * - 페이지가 <AppPanelTeleport to="left"> 로 내용을 보냄
 */
const props = defineProps<{ side: PanelId }>()

const el = useTemplateRef<HTMLElement>('el')
const target = usePanelTargets().target(props.side)

onMounted(() => {
  target.value = el.value
})
onBeforeUnmount(() => {
  if (target.value === el.value) target.value = null
})
</script>

<template>
  <div
    ref="el"
    class="h-full"
  />
</template>
