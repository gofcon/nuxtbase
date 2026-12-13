import { shallowRef } from 'vue'
import type { ShallowRef } from 'vue'
import type { PanelId } from './useAppPanels'

// 패널 Teleport 대상 요소 (AppPanelHost 가 화면에 붙을 때 등록, 떨어질 때 해제)
// - 브라우저에서만 설정되므로 서버 요청 간에 공유되어도 문제 없음
const targets: Record<PanelId, ShallowRef<HTMLElement | null>> = {
  left: shallowRef(null),
  right: shallowRef(null),
  bottom: shallowRef(null)
}

/**
 * 페이지 내용을 패널로 Teleport 할 대상
 * - 페이지에서 definePageMeta({ panels: { left: { teleport: true } } }) 로 패널에 대상을 만들고
 *   <AppPanelTeleport to="left"> 로 보내거나, leftTarget 으로 직접 <Teleport :to="leftTarget"> 사용
 */
export function usePanelTargets() {
  return {
    leftTarget: targets.left,
    rightTarget: targets.right,
    bottomTarget: targets.bottom,
    target: (id: PanelId) => targets[id]
  }
}
