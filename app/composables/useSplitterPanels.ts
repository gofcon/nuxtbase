import type { SplitterItem } from '@nuxt/ui'
import type { Ref } from 'vue'
import type { PanelId } from './useAppPanels'

export type PanelSizeUnit = 'px' | '%'

export interface SplitterPanelSpec {
  defaultSize: number
  /** 첫 렌더 크기 (없으면 defaultSize). 접힌 채 시작하면 0 */
  initialSize?: number
  minSize: number
  sizeUnit: PanelSizeUnit
}

interface SplitterPanelApi {
  collapse: () => void
  resize: (size: number) => void
  isCollapsed: unknown
}

/**
 * 첫 렌더(측정 전) 고정 클래스. Tailwind 가 찾을 수 있도록 정적 문자열로 둠.
 * - 고정 패널: CSS 변수(--app-panel-*-init)로 설정 크기에 고정
 * - fill: 남은 공간 전부
 */
export const PANEL_PIN_CLASS = {
  left: '!flex-[0_0_var(--app-panel-left-init)]',
  right: '!flex-[0_0_var(--app-panel-right-init)]',
  bottom: '!flex-[0_0_var(--app-panel-bottom-init)]',
  fill: '!flex-[1_1_0]'
} as const

function cssSize({ defaultSize, initialSize, sizeUnit }: SplitterPanelSpec) {
  return `${initialSize ?? defaultSize}${sizeUnit === '%' ? '%' : 'px'}`
}

/** PANEL_PIN_CLASS 가 쓰는 CSS 변수. splitter 를 감싸는 요소의 style 에 넣음 */
export function panelInitVars(panels: Partial<Record<'left' | 'right' | 'bottom', SplitterPanelSpec>>) {
  const vars: Record<string, string> = {}
  for (const [id, spec] of Object.entries(panels)) {
    if (spec) vars[`--app-panel-${id}-init`] = cssSize(spec)
  }
  return vars
}

/**
 * USplitter 그룹 하나의 접기/펼치기 동작
 * - 첫 렌더 깜빡임 방지: reka-ui 는 그룹 크기를 측정하기 전까지 px 값을 flex-grow 비율로 써서
 *   패널이 잘못 그려짐 → 첫 @layout(측정 완료) 전까지 layoutReady=false 로 두고 PANEL_PIN_CLASS 사용
 * - collapsed state(ref) ↔ 패널 collapse/expand 동기화 (header 버튼, 단축키, 드래그)
 * - 펼칠 때 복원 크기: reka-ui 의 expand() 는 드래그로 접으면 minSize 로 펼치므로
 *   "버튼으로 접기 직전" / "드래그 시작 직전" 크기를 직접 저장해 그 크기로 펼침
 *   (너무 작은 크기 = minSize 미만 또는 defaultSize 의 1/4 미만은 저장하지 않음, 없으면 defaultSize)
 */
export function useSplitterPanels(options: {
  /** useTemplateRef 로 얻은 USplitter 인스턴스 */
  splitter: Readonly<Ref<unknown>>
  /** 현재 items (layoutReady 에 따라 class 가 바뀌므로 함수로 받음) */
  items: () => SplitterItem[]
  orientation: 'horizontal' | 'vertical'
  /**
   * 접을 수 있는 패널: id → 크기 설정 + collapsed state
   * - 함수로 받음: splitter 를 다시 만들 때 크기 설정이 바뀜 (layout 이 cookie 기준으로 다시 계산)
   */
  panels: () => Record<string, { spec: SplitterPanelSpec, collapsed: Ref<boolean> } | undefined>
}) {
  const { isDesktop } = useAppPanels()
  const page = usePagePanels()
  const panelsOf = options.panels
  const layoutReady = ref(false)
  const restoreSize: Record<string, number | null> = {}

  // 다른 layout 에서 화면 이동으로 들어오면 splitter 가 화면에 붙기 전(크기 0)에 배치를 계산하다 포기하고,
  // reka-ui 는 이후 다시 계산하지 않음 → 붙은 뒤에도 배치가 없으면 key 를 바꿔 splitter 를 다시 만듦
  const splitterKey = ref(0)
  onMounted(() => {
    requestAnimationFrame(() => {
      if (!layoutReady.value) splitterKey.value++
    })
  })

  // desktop ↔ mobile 전환 시 splitter 가 다시 렌더링되므로 초기 고정 다시 적용
  watch(isDesktop, (desktop) => {
    if (desktop) layoutReady.value = false
  })

  function panelOf(id: string) {
    const index = options.items().findIndex(item => item.id === id)
    const panelsRef = (options.splitter.value as { panelsRef?: unknown[] } | null)?.panelsRef
    return index === -1 ? undefined : panelsRef?.[index] as SplitterPanelApi | undefined
  }

  function currentSize(id: string) {
    const spec = panelsOf()[id]?.spec
    const el = document.getElementById(id)
    const group = el?.parentElement
    if (!spec || !el || !group) return 0
    const horizontal = options.orientation === 'horizontal'
    const size = horizontal ? el.getBoundingClientRect().width : el.getBoundingClientRect().height
    if (spec.sizeUnit !== '%') return size
    const groupSize = horizontal ? group.getBoundingClientRect().width : group.getBoundingClientRect().height
    return groupSize ? size / groupSize * 100 : 0
  }

  function isUsableSize(id: string, size: number) {
    const spec = panelsOf()[id]?.spec
    return !!spec && size > 0 && size >= spec.minSize && size >= spec.defaultSize / 4
  }

  function rememberSize(id: string) {
    const size = currentSize(id)
    if (isUsableSize(id, size)) restoreSize[id] = size
  }

  function targetSize(id: string) {
    const saved = restoreSize[id]
    return saved != null && isUsableSize(id, saved) ? saved : panelsOf()[id]!.spec.defaultSize
  }

  function isPanelCollapsed(id: string) {
    const collapsed = panelOf(id)?.isCollapsed
    return typeof collapsed === 'function' ? Boolean(collapsed()) : Boolean(collapsed)
  }

  function setPanelCollapsed(id: string, collapsed: boolean) {
    const panel = panelOf(id)
    // 배치 계산 전에는 collapse/resize 가 실패하므로 건드리지 않음
    if (!panel || !layoutReady.value) return
    // 드래그로 이미 같은 상태가 된 경우(state 동기화로 들어온 경우)는 건드리지 않음
    if (isPanelCollapsed(id) === collapsed) return
    if (collapsed) {
      rememberSize(id)
      panel.collapse()
    } else {
      panel.resize(targetSize(id))
    }
  }

  for (const [id, panel] of Object.entries(panelsOf())) {
    if (!panel) continue
    watch(panel.collapsed, (v) => {
      setPanelCollapsed(id, v)
      // 페이지가 열림 상태를 지정한 경우는 저장하지 않음 → 다른 페이지로 가면 원래 상태로 돌아감
      if (page.open(id as PanelId) === undefined) savePanelState(id as PanelId, { collapsed: v })
    })

    // 화면 이동 시 그 페이지의 크기(페이지 size 또는 cookie 크기)로 맞춤
    // - layout 이 화면 이동 때만 크기 설정을 다시 계산(새 객체)하므로 드래그 중에는 동작하지 않음
    // - 페이지 size 로 드래그해 둔 크기가 다음 페이지에 남지 않도록 값이 같아도 다시 맞춤
    watch(() => panelsOf()[id]?.spec, (spec) => {
      restoreSize[id] = null
      const target = panelOf(id)
      if (!spec || !target || !layoutReady.value || panelsOf()[id]?.collapsed.value) return
      if (Math.abs(currentSize(id) - spec.defaultSize) > 0.5) target.resize(spec.defaultSize)
    })
  }

  // ---- USplitter 이벤트 핸들러 ----
  // 크기가 바뀔 때마다(드래그, 펼치기, 창 크기) 펼쳐진 패널의 크기를 cookie 에 저장
  // - @layout 은 화면을 다시 그리기 전에 오므로 DOM 대신 이벤트 값 사용 (각 패널의 sizeUnit 단위)
  function onLayout(layout: number[]) {
    layoutReady.value = true
    const items = options.items()
    for (const [id, panel] of Object.entries(panelsOf())) {
      if (!panel || panel.collapsed.value) continue
      // 페이지가 크기를 지정한 경우는 저장하지 않음 → 다른 페이지로 가면 원래 크기로 돌아감
      if (page.size(id as PanelId) !== undefined) continue
      const size = layout[items.findIndex(item => item.id === id)]
      if (size == null || !isUsableSize(id, size)) continue
      const rounded = Math.round(size * 10) / 10
      savePanelState(id as PanelId, { size: rounded, unit: panel.spec.sizeUnit })
    }
  }

  // 드래그 시작 직전 크기 저장 (핸들 양쪽 패널)
  function onDragging(index: number, dragging: boolean) {
    if (!dragging) return
    const items = options.items()
    for (const id of [items[index]?.id, items[index + 1]?.id]) {
      if (id && panelsOf()[id]) rememberSize(id)
    }
  }

  // 드래그로 접히거나 펼쳐진 경우 → state 동기화
  function syncCollapsed(index: number, collapsed: boolean) {
    const id = options.items()[index]?.id
    const panel = id ? panelsOf()[id] : undefined
    if (panel) panel.collapsed.value = collapsed
  }

  return {
    layoutReady,
    /** USplitter 의 :key 에 연결 */
    splitterKey,
    onLayout,
    onDragging,
    onCollapse: (index: number) => syncCollapsed(index, true),
    onExpand: (index: number) => syncCollapsed(index, false)
  }
}
