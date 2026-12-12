/**
 * 화면 이동 시 페이지별 패널 열림 상태 적용 (definePageMeta({ panels: { left: { open: false } } }))
 * - flush: 'sync' → 화면 이동이 확정되는 즉시, layout 이 새 페이지 기준으로 다시 그리기 전에 적용
 * - 첫 화면은 서버가 같은 규칙으로 그림 (useAppPanels 의 초기값)
 */
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  watch(router.currentRoute, () => nuxtApp.runWithContext(applyPagePanelState), { flush: 'sync' })
})
