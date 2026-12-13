/**
 * layout 공통 동작 (default / workspace layout 에서 한 번씩 호출)
 * - left 패널(id="left") 실제 폭 측정 → header 의 left 컨트롤러가 경계선 위치를 따라감
 * - 단축키 (VS Code 와 동일): Ctrl+B = left, Ctrl+Alt+B = right, Ctrl+J = bottom(workspace)
 */
export function useAppShell(options: {
  /** left 패널이 든 splitter 의 key (splitter 를 다시 만들면 #left 요소가 바뀌므로 관찰 재연결) */
  leftSplitterKey?: () => unknown
} = {}) {
  const {
    isDesktop, bottomActive, leftWidth,
    toggleLeft, toggleRight, toggleBottom
  } = useAppPanels()

  // ---- left 패널 폭 측정 ----
  let leftObserver: ResizeObserver | undefined

  function observeLeftPanel() {
    leftObserver?.disconnect()
    const el = document.getElementById('left')
    if (!el) return
    leftObserver = new ResizeObserver(([entry]) => {
      const width = entry?.target.getBoundingClientRect().width ?? 0
      // 접힌 상태(0)는 저장하지 않음 → 컨트롤러가 마지막으로 펼쳐졌던 경계 위치에 머묾
      if (width > 0) leftWidth.value = width
    })
    leftObserver.observe(el)
  }

  // desktop ↔ mobile 전환, splitter 재생성 시 #left 요소가 바뀌므로 재연결
  watch(isDesktop, () => nextTick(observeLeftPanel))
  if (options.leftSplitterKey) watch(options.leftSplitterKey, () => nextTick(observeLeftPanel))
  onMounted(observeLeftPanel)
  onBeforeUnmount(() => leftObserver?.disconnect())

  // ---- 단축키 ----
  defineShortcuts({
    meta_b: toggleLeft,
    meta_alt_b: toggleRight,
    meta_j: () => {
      if (bottomActive.value) toggleBottom()
    }
  })
}
