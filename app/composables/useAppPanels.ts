import type { PanelSizeUnit } from './useSplitterPanels'

export type PanelId = 'left' | 'right' | 'bottom'

/** cookie 'app-panels' 에 저장하는 패널 상태 (새로고침해도 마지막 크기/접힘 유지) */
export type PanelCookie = Partial<Record<PanelId, { size?: number, unit?: PanelSizeUnit, collapsed?: boolean }>>

/** 패널 상태 cookie (서버도 읽음 → 첫 화면부터 마지막 상태로 그림) */
export function usePanelCookie() {
  return useCookie<PanelCookie>('app-panels', {
    default: () => ({}),
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax'
  })
}

/** cookie 의 일부만 바꿔 저장 */
export function savePanelState(id: PanelId, patch: NonNullable<PanelCookie[PanelId]>) {
  const cookie = usePanelCookie()
  cookie.value = { ...cookie.value, [id]: { ...cookie.value[id], ...patch } }
}

/**
 * app.config 의 panels 에 cookie 의 마지막 크기를 반영한 설정
 * - defaultSize: 마지막 크기 (단위가 같고 min~max 범위일 때만, 아니면 app.config 값) → 펼칠 때 돌아갈 크기
 * - initialSize: 첫 렌더 크기 (접혀 있었으면 0)
 */
export function usePanelSpecs() {
  const { panels } = useAppConfig()
  const cookie = usePanelCookie()

  function spec<T extends { sizeUnit: PanelSizeUnit, defaultSize: number, minSize: number, maxSize: number }>(id: PanelId, config: T) {
    const saved = cookie.value[id]
    const size = saved?.size != null && saved.unit === config.sizeUnit
      && saved.size >= config.minSize && saved.size <= config.maxSize
      ? saved.size
      : config.defaultSize
    return { ...config, defaultSize: size, initialSize: saved?.collapsed ? 0 : size }
  }

  return {
    left: spec('left', panels.left),
    right: spec('right', panels.right),
    bottom: spec('bottom', panels.bottom)
  }
}

/**
 * layout 의 left / right / bottom 패널 상태 (header 컨트롤러, 단축키, layout 이 공유)
 * - desktop(lg 이상): USplitter 패널을 collapse / expand
 * - mobile: USlideover 로 open / close
 * - bottom 은 workspace layout 에서만 사용 (bottomActive)
 */
export function useAppPanels() {
  const isDesktop = useState('app-panels-desktop', () => true)

  // 접힘 상태: cookie 의 마지막 값으로 시작
  const cookie = usePanelCookie()
  const leftCollapsed = useState('app-panels-left-collapsed', () => !!cookie.value.left?.collapsed)
  const rightCollapsed = useState('app-panels-right-collapsed', () => !!cookie.value.right?.collapsed)
  const bottomCollapsed = useState('app-panels-bottom-collapsed', () => !!cookie.value.bottom?.collapsed)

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
   * - 측정 전: 마지막 크기(cookie) 또는 app.config 의 defaultSize 를 단위 그대로 사용 ('%' 면 header 폭 대비 %)
   *   → header 와 splitter 가 모두 full width 라 서버/클라이언트 첫 렌더 위치가 같아 튀지 않음
   */
  const leftSpec = usePanelSpecs().left
  const leftBoundary = computed(() => {
    if (leftWidth.value != null) return `${leftWidth.value}px`
    const { defaultSize, sizeUnit } = leftSpec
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
