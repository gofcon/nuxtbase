import { defineAsyncComponent, h, resolveComponent } from 'vue'
import type { Component } from 'vue'
import type { CookieRef } from '#app'
import type { PanelSizeUnit } from './useSplitterPanels'
import AppPanelHost from '../components/app/AppPanelHost.vue'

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
  /**
   * true 면 패널을 빈 Teleport 대상으로 둠 → 페이지가 <AppPanelTeleport to="left"> 로 내용을 보냄
   * (페이지의 상태를 그대로 쓰는 패널 내용. component 보다 우선)
   */
  teleport?: boolean
  /**
   * 이 페이지에 들어올 때의 크기 (단위는 app.config 의 sizeUnit)
   * - 이 페이지에서 드래그로 바꾼 크기는 cookie 에 저장하지 않음
   * - size 가 없는 페이지로 가면 cookie 의 원래 크기로 돌아감
   */
  size?: number
  /** 이 페이지에서만 쓰는 최소 크기 (없으면 app.config) */
  minSize?: number
  /** 이 페이지에서만 쓰는 최대 크기 (없으면 app.config) */
  maxSize?: number
  /** 이 페이지에서 모바일 slideover 폭 (없으면 app.config 의 mobileSize). left / right 만 */
  mobileSize?: PanelMobileSize
}

/** 모바일(lg 미만) slideover 폭: xs 20rem · sm 24rem · md 28rem · lg 32rem · full 화면 전체 */
export type PanelMobileSize = 'xs' | 'sm' | 'md' | 'lg' | 'full'

// sm: 도 함께: USlideover 기본값 sm:max-w-md 가 640px 이상에서 이기지 않게
const MOBILE_SIZE_CLASS: Record<PanelMobileSize, string> = {
  xs: 'max-w-xs sm:max-w-xs',
  sm: 'max-w-sm sm:max-w-sm',
  md: 'max-w-md sm:max-w-md',
  lg: 'max-w-lg sm:max-w-lg',
  full: 'max-w-none sm:max-w-none'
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
 * app.config 의 panels 에 페이지 설정과 cookie 의 마지막 크기를 반영한 설정
 * - minSize / maxSize: 페이지 설정이 있으면 그 값
 * - defaultSize: 페이지 size → cookie 의 마지막 크기(단위가 같고 min~max 범위일 때만) → app.config 순서
 *   → 펼칠 때 돌아갈 크기
 * - initialSize: 첫 렌더 크기 (접힌 상태면 0)
 */
export function resolvePanelSpecs(
  config: PanelConfig,
  cookie: PanelCookie,
  collapsed: Partial<Record<PanelId, boolean>>,
  page: PagePanels = {}
) {
  function spec<T extends { sizeUnit: PanelSizeUnit, defaultSize: number, minSize: number, maxSize: number }>(id: PanelId, panel: T) {
    const option = page[id] || undefined
    const minSize = option?.minSize ?? panel.minSize
    const maxSize = option?.maxSize ?? panel.maxSize
    const clamp = (value: number) => Math.min(maxSize, Math.max(minSize, value))
    const saved = cookie[id]
    const size = option?.size != null
      ? clamp(option.size)
      : saved?.size != null && saved.unit === panel.sizeUnit && saved.size >= minSize && saved.size <= maxSize
        ? saved.size
        : clamp(panel.defaultSize)
    return { ...panel, minSize, maxSize, defaultSize: size, initialSize: collapsed[id] ? 0 : size }
  }

  return {
    left: spec('left', config.left),
    right: spec('right', config.right),
    bottom: spec('bottom', config.bottom)
  }
}

/** 현재 상태(페이지 설정 + cookie 크기 + 접힘) 기준 패널 설정 */
export function usePanelSpecs() {
  const { leftCollapsed, rightCollapsed, bottomCollapsed } = useAppPanels()
  return resolvePanelSpecs(useAppConfig().panels, usePanelCookie().value, {
    left: leftCollapsed.value,
    right: rightCollapsed.value,
    bottom: bottomCollapsed.value
  }, usePagePanels().options())
}

const asyncPanelComponents = new WeakMap<object, Component>()

// teleport: true 일 때 패널 내용 (side 를 넘긴 AppPanelHost)
const panelHost = (side: PanelId): Component => ({ name: `AppPanelHost-${side}`, render: () => h(AppPanelHost, { side }) })
const panelHosts: Record<PanelId, Component> = {
  left: panelHost('left'),
  right: panelHost('right'),
  bottom: panelHost('bottom')
}

/**
 * 현재 페이지의 패널 설정 (definePageMeta({ panels }))
 * - router.currentRoute 기준: 화면 이동이 확정되는 즉시 반영 (layout / header 가 같은 값을 봄)
 */
export function usePagePanels() {
  const appConfig = useAppConfig()
  const { panels } = appConfig
  const route = useRouter().currentRoute

  /** 현재 페이지의 panels 설정 전체 */
  const options = (): PagePanels => (route.value.meta.panels as PagePanels | undefined) ?? {}
  const option = (id: PanelId) => options()[id]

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
    if (value && value.teleport) return panelHosts[id]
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

  /** 페이지가 지정한 크기 (없으면 undefined) */
  const size = (id: PanelId) => {
    const value = option(id)
    return value ? value.size : undefined
  }

  /** 크기 관련 설정이 바뀌었는지 비교하는 값 (화면 이동 시 layout 이 크기를 다시 계산) */
  const sizeKey = () => PANEL_IDS.map((id) => {
    const value = option(id)
    return value ? `${value.size ?? ''}/${value.minSize ?? ''}/${value.maxSize ?? ''}` : ''
  }).join('|')

  /**
   * 현재 화면이 패널 layout 인지 (header / footer 의 패널 컨트롤러 표시 기준)
   * - meta.layout 이름 (없으면 default). layout: false 면 meta.pageLayout (페이지 안 <NuxtLayout>)
   * - 이름이 없거나 패널 없는 layout(app.config header.noControllerLayouts)이면 false
   */
  const hasLayoutPanels = () => {
    const meta = route.value.meta
    const name = meta.layout === false ? meta.pageLayout : String(unref(meta.layout) ?? 'default')
    return !!name && !appConfig.header.noControllerLayouts.includes(name)
  }

  /** 모바일 slideover 의 폭 class (페이지 mobileSize → app.config → xs) */
  const mobileClass = (id: 'left' | 'right') => {
    const value = option(id)
    const size = (value ? value.mobileSize : undefined) ?? panels[id].mobileSize ?? 'xs'
    return MOBILE_SIZE_CLASS[size] ?? MOBILE_SIZE_CLASS.xs
  }

  return { options, enabled, open, component, size, sizeKey, hasLayoutPanels, mobileClass }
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

  /** 모바일 메뉴(header 의 navigation drawer) 열림. header.mobileControlsInFooter 면 footer 의 메뉴 버튼이 엶 */
  const mobileMenuOpen = useState('app-mobile-menu-open', () => false)

  /** 모바일에서 화면을 덮는 것(left / right / bottom slideover, 메뉴 drawer)은 하나만 열리게 함 */
  function closeMobileOverlays(except?: 'left' | 'right' | 'bottom' | 'menu') {
    if (except !== 'left') leftOpen.value = false
    if (except !== 'right') rightOpen.value = false
    if (except !== 'bottom') bottomOpen.value = false
    if (except !== 'menu') mobileMenuOpen.value = false
  }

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
  const leftSpec = resolvePanelSpecs(useAppConfig().panels, cookie.value, {}, page.options()).left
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
    else {
      closeMobileOverlays('left')
      leftOpen.value = !leftOpen.value
    }
  }

  function toggleRight() {
    if (!page.enabled('right')) return
    if (isDesktop.value) rightCollapsed.value = !rightCollapsed.value
    else {
      closeMobileOverlays('right')
      rightOpen.value = !rightOpen.value
    }
  }

  function toggleBottom() {
    if (!page.enabled('bottom')) return
    if (isDesktop.value) bottomCollapsed.value = !bottomCollapsed.value
    else {
      closeMobileOverlays('bottom')
      bottomOpen.value = !bottomOpen.value
    }
  }

  /** 모바일 메뉴 drawer 열기 / 닫기 (다른 모바일 패널은 닫음) */
  function toggleMenu() {
    closeMobileOverlays('menu')
    mobileMenuOpen.value = !mobileMenuOpen.value
  }

  return {
    isDesktop,
    leftCollapsed,
    rightCollapsed,
    bottomCollapsed,
    leftOpen,
    rightOpen,
    bottomOpen,
    mobileMenuOpen,
    bottomActive,
    leftWidth,
    leftBoundary,
    leftVisible,
    rightVisible,
    bottomVisible,
    toggleLeft,
    toggleRight,
    toggleBottom,
    toggleMenu,
    closeMobileOverlays
  }
}
