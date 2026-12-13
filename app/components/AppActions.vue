<script setup lang="ts">
/**
 * 페이지 액션 버튼 (저장, 작성 등)
 *   <AppActions><UButton icon="i-lucide-save" label="저장" /></AppActions>
 * - 데스크톱(lg 이상): header 오른쪽 (#header-actions)
 * - 모바일: footer 바 가운데, 메뉴 버튼 옆 (#footer-actions) → 엄지가 닿는 아래쪽
 *   (app.config header.mobileControlsInFooter 가 false 거나 페이지가 footer: false 면 header 로)
 * - 화면 크기가 바뀌면 자동으로 옮겨감. 브라우저에서만 그려짐 (서버 렌더에는 없음)
 * - 항상 한 곳에만 두려면 직접 <Teleport to="#header-actions"> / <Teleport to="#footer-actions">
 */
const appConfig = useAppConfig()
const route = useRoute()
const { isDesktop } = useAppPanels()

const target = computed(() => {
  const footerBar = !isDesktop.value
    && appConfig.header.mobileControlsInFooter
    && route.meta.footer !== false
  if (footerBar) return '#footer-actions'
  return route.meta.header !== false ? '#header-actions' : undefined
})
</script>

<template>
  <ClientOnly>
    <!-- defer: footer 는 페이지보다 뒤에 그려지므로 대상이 생긴 뒤에 붙임 -->
    <Teleport
      v-if="target"
      :to="target"
      defer
    >
      <slot />
    </Teleport>
  </ClientOnly>
</template>
