import { defineAsyncComponent, resolveComponent } from 'vue'
import type { Component } from 'vue'
import type { CookieRef } from '#app'
import type { PanelSizeUnit } from './useSplitterPanels'

export type PanelId = 'left' | 'right' | 'bottom'
const PANEL_IDS: PanelId[] = ['left', 'right', 'bottom']

/**
 * 페이지별 패널 설정: definePageMeta({ panels: { left: false, right: { open: false, component: 'KicsDetail' } } })
 * - false: 이 페이지에서 패널과 컨트롤러를 없앰
 */
export interface PagePanelOptions {
  /**
   * 이 페이지에 들어올 때 열림(true) / 닫힘(false)
   * - 이 페이지에서 사용자가 열고 닫은 상태는 cookie 에 저장하지 않음
   * - open 이 없는 페이지로 가면 cookie 의 원래 상태로 돌아감
   */
  open?: boolean
  /**
   * 패널 내용 (없으면 layout 기본: AppLeftPanel / AppRightPanel / AppBottomPanel)
   * - 문자열: 전역 컴포넌트 이름 (app/components/global/ 또는 *.global.vue)
   * - 함수: () => import('~/components/KicsDetail.vue')
   */
  component?: string | (() => Promise<Component | { default: Component }>)
}

export type PagePanels = Partial<Record<PanelId, false | PagePanelOptions>>

/** cookie 'app-panels' 에 저장하는 패널 상태 (새로고침해도 마지막 크기/접힘 유지) */
export type PanelCookie = Partial<Record<PanelId, { size?: number, unit?: PanelSizeUnit, collapsed?: boolean }>>

/** 패널 상태 cookie (서버도 읽음 → 첫 화면부터 마지막 상태로 그림) */
// - 앱 하나에 ref 하나만 만들어 공유 (읽는 쪽과 저장하는 쪽이 항상 같은 값을 봄)
export function usePanelCookie() {
  const nuxtApp = useNuxtApp() as ReturnType<typeof useNuxtApp> & { _appPanelsCookie?: CookieRef<PanelCookie> }
  nuxtApp._appPanelsCookie ??= useCookie<PanelCookie>('app-panels', {
    default: () => ({}),
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax'
  })
  return nuxtApp._appPanelsCookie
}

/** cookie 의 일부만 바꿔 저장 */
export function savePanelState(id: PanelId, patch: NonNullable<PanelCookie[PanelId]>) {
  const cookie = usePanelCookie()
  cookie.value = { ...cookie.value, [id]: { ...cookie.value[id], ...patch } }
}

type PanelConfig = ReturnType<typeof useAppConfig>['panels']

/**
 * app.config 의 panels 에 cookie 의 마지막 크기를 반영한 설정
 * - defaultSize: 마지막 크기 (단위가 같고 min~max 범위일 때만, 아니면 app.config 값) → 펼칠 때 돌아갈 크기
 * - initialSize: 첫 렌더 크기 (접힌 상태면 0)
 */
export function resolvePanelSpecs(config: PanelConfig, cookie: PanelCookie, collapsed: Partial<Record<PanelId, boolean>>) {
  function spec<T extends { sizeUnit: PanelSizeUnit, defaultSize: number, minSize: number, maxSize: number }>(id: PanelId, panel: T) {
    const saved = cookie[id]
    const size = saved?.size != null && saved.unit === panel.sizeUnit
      && saved.size >= panel.minSize && saved.size <= panel.maxSize
      ? saved.size
      : panel.defaultSize
    return { ...panel, defaultSize: size, initialSize: collapsed[id] ? 0 : size }
  }

  return {
    left: spec('left', config.left),
    right: spec('right', config.right),
    bottom: spec('bottom', config.bottom)
  }
}

/** 현재 상태(cookie 크기 + 접힘) 기준 패널 설정. layout 이 splitter 를 만들 때 사용 */
export function usePanelSpecs() {
  const { leftCollapsed, rightCollapsed, bottomCollapsed } = useAppPanels()
  return resolvePanelSpecs(useAppConfig().panels, usePanelCookie().value, {
    left: leftCollapsed.value,
    right: rightCollapsed.value,
    bottom: bottomCollapsed.value
  })
}

const asyncPanelComponents = new WeakMap<object, Component>()

/**
 * 현재 페이지의 패널 설정 (definePageMeta({ panels }))
 * - router.currentRoute 기준: 화면 이동이 확정되는 즉시 반영 (layout / header 가 같은 값을 봄)
 */
export function usePagePanels() {
  const { panels } = useAppConfig()
  const route = useRouter().currentRoute

  const option = (id: PanelId) => (route.value.meta.panels as PagePanels | undefined)?.[id]

  /** app.config 에서 켜져 있고, 페이지가 false 로 끄지 않았으면 true */
  const enabled = (id: PanelId) => panels[id].enabled && option(id) !== false

  /** 페이지가 지정한 열림 상태 (없으면 undefined) */
  const open = (id: PanelId) => {
    const value = option(id)
    return value ? value.open : undefined
  }

  /** 페이지가 지정한 패널 내용 (없으면 undefined → layout 기본 컴포넌트). 렌더 중에 호출 */
  const component = (id: PanelId): Component | string | undefined => {
    const value = option(id)
    const target = value ? value.component : undefined
    if (!target) return undefined
    if (typeof target === 'string') return resolveComponent(target)
    let async = asyncPanelComponents.get(target)
    if (!async) {
      async = defineAsyncComponent(target as () => Promise<Component>)
      asyncPanelComponents.set(target, async)
    }
    return async
  }

  return { enabled, open, component }
}

/**
 * 화면 이동 시 패널 접힘 상태 적용 (plugins/panels.ts 가 호출)
 * - 페이지가 open 을 지정했으면 그 값, 아니면 cookie 의 원래 상태
 */
export function applyPagePanelState() {
  const { leftCollapsed, rightCollapsed, bottomCollapsed } = useAppPanels()
  const cookie = usePanelCookie()
  const page = usePagePanels()
  const states = { left: leftCollapsed, right: rightCollapsed, bottom: bottomCollapsed }
  for (const id of PANEL_IDS) {
    const open = page.open(id)
    states[id].value = open !== undefined ? !open : !!cookie.value[id]?.collapsed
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

  // 접힘 상태: 페이지가 open 을 지정했으면 그 값, 아니면 cookie 의 마지막 값으로 시작
  const cookie = usePanelCookie()
  const page = usePagePanels()
  const initialCollapsed = (id: PanelId) => {
    const open = page.open(id)
    return open !== undefined ? !open : !!cookie.value[id]?.collapsed
  }
  const leftCollapsed = useState('app-panels-left-collapsed', () => initialCollapsed('left'))
  const rightCollapsed = useState('app-panels-right-collapsed', () => initialCollapsed('right'))
  const bottomCollapsed = useState('app-panels-bottom-collapsed', () => initialCollapsed('bottom'))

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
  const leftSpec = resolvePanelSpecs(useAppConfig().panels, cookie.value, {}).left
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
    if (!page.enabled('left')) return
    if (isDesktop.value) leftCollapsed.value = !leftCollapsed.value
    else leftOpen.value = !leftOpen.value
  }

  function toggleRight() {
    if (!page.enabled('right')) return
    if (isDesktop.value) rightCollapsed.value = !rightCollapsed.value
    else rightOpen.value = !rightOpen.value
  }

  function toggleBottom() {
    if (!page.enabled('bottom')) return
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
