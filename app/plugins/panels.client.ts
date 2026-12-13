/**
 * 패널 공통 동작 (브라우저)
 * - lg(1024px) 기준 desktop / mobile 판별. desktop 이 되면 모바일 slideover / 메뉴 drawer 를 닫음
 *   (첫 화면이 모두 붙은 뒤 판별 → 서버 렌더와 첫 화면이 같아 hydration 이 어긋나지 않음)
 * - 화면 이동 시 페이지별 패널 열림 상태 적용 (definePageMeta({ panels: { left: { open: false } } }))
 * - flush: 'sync' → 화면 이동이 확정되는 즉시, layout 이 새 페이지 기준으로 다시 그리기 전에 적용
 * - 첫 화면은 서버가 같은 규칙으로 그림 (useAppPanels 의 초기값)
 */
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  watch(router.currentRoute, () => nuxtApp.runWithContext(applyPagePanelState), { flush: 'sync' })

  // app:mounted 는 비동기 layout 이 붙기 전이라 여기서 바꾸면 hydration 이 어긋남 → 첫 화면이 다 붙은 뒤(첫 suspense:resolve) 한 번
  let started = false
  nuxtApp.hook('app:suspense:resolve', () => {
    if (started) return
    started = true
    const { isDesktop, closeMobileOverlays } = nuxtApp.runWithContext(() => useAppPanels()) as ReturnType<typeof useAppPanels>
    const mq = window.matchMedia('(min-width: 1024px)')
    const update = () => {
      isDesktop.value = mq.matches
      if (mq.matches) closeMobileOverlays()
    }
    update()
    mq.addEventListener('change', update)
  })
})
