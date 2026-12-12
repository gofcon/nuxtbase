/**
 * layout 의 left / right / bottom 패널 상태 (header 컨트롤러, 단축키, layout 이 공유)
 * - desktop(lg 이상): USplitter 패널을 collapse / expand
 * - mobile: USlideover 로 open / close
 * - bottom 은 workspace layout 에서만 사용 (bottomActive)
 */
export function useAppPanels() {
  const appConfig = useAppConfig()
  const isDesktop = useState('app-panels-desktop', () => true)

  const leftCollapsed = useState('app-panels-left-collapsed', () => false)
  const rightCollapsed = useState('app-panels-right-collapsed', () => false)
  const bottomCollapsed = useState('app-panels-bottom-collapsed', () => false)

  const leftOpen = useState('app-panels-left-open', () => false)
  const rightOpen = useState('app-panels-right-open', () => false)
  const bottomOpen = useState('app-panels-bottom-open', () => false)

  /** 현재 layout 에 bottom 패널이 있는지 (workspace layout 이 설정) → header 컨트롤러 표시 여부 */
  const bottomActive = useState('app-panels-bottom-active', () => false)

  /** left 패널 실제 폭(px). useAppShell 이 ResizeObserver 로 갱신. 측정 전(SSR/첫 렌더)은 null */
  const leftWidth = useState<number | null>('app-panels-left-width', () => null)

  /**
   * header 컨트롤러 x 위치(CSS left 값)
   * - 측정 후: 실제 폭 px
   * - 측정 전: app.config 의 defaultSize 를 단위 그대로 사용 ('%' 면 header 폭 대비 %)
   *   → header 와 splitter 가 모두 full width 라 서버/클라이언트 첫 렌더 위치가 같아 튀지 않음
   */
  const leftBoundary = computed(() => {
    if (leftWidth.value != null) return `${leftWidth.value}px`
    const { defaultSize, sizeUnit } = appConfig.panels.left
    return sizeUnit === '%' ? `${defaultSize}%` : `${defaultSize}px`
  })

  /** 현재 화면에서 패널이 보이는지 (컨트롤러 아이콘 표시용) */
  const leftVisible = computed(() => isDesktop.value ? !leftCollapsed.value : leftOpen.value)
  const rightVisible = computed(() => isDesktop.value ? !rightCollapsed.value : rightOpen.value)
  const bottomVisible = computed(() => isDesktop.value ? !bottomCollapsed.value : bottomOpen.value)

  function toggleLeft() {
    if (isDesktop.value) leftCollapsed.value = !leftCollapsed.value
    else leftOpen.value = !leftOpen.value
  }

  function toggleRight() {
    if (isDesktop.value) rightCollapsed.value = !rightCollapsed.value
    else rightOpen.value = !rightOpen.value
  }

  function toggleBottom() {
    if (isDesktop.value) bottomCollapsed.value = !bottomCollapsed.value
    else bottomOpen.value = !bottomOpen.value
  }

  return {
    isDesktop,
    leftCollapsed,
    rightCollapsed,
    bottomCollapsed,
    leftOpen,
    rightOpen,
    bottomOpen,
    bottomActive,
    leftWidth,
    leftBoundary,
    leftVisible,
    rightVisible,
    bottomVisible,
    toggleLeft,
    toggleRight,
    toggleBottom
  }
}
