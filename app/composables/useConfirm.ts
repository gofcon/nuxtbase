import { GConfirm } from '#components'
import type { GConfirmProps } from '../components/g/GConfirm.vue'

export type ConfirmOptions = GConfirmProps

/**
 * 확인 창을 열고 사용자의 선택을 기다림 (GConfirm + Nuxt UI useOverlay)
 *   const confirm = useConfirm()
 *   const ok = await confirm({ title: t('doc.deleteTitle'), description: t('doc.deleteMessage'), destructive: true })
 *   if (!ok) return
 * - 확인 true, 취소·Esc·바깥 클릭 false
 * - onConfirm: 확인 버튼을 누른 뒤 실행할 작업. 끝날 때까지 창이 열린 채 loading, 오류면 창 유지
 *   await confirm({ title, destructive: true, onConfirm: () => $api(`/docs/${id}`, { method: 'DELETE' }) })
 * - 창은 열 때마다 만들고 닫히면 없앰 (destroyOnClose)
 */
export function useConfirm() {
  const overlay = useOverlay()

  return async (options: ConfirmOptions): Promise<boolean> => {
    const modal = overlay.create(GConfirm, { destroyOnClose: true })
    const result = await modal.open(options)
    return result === true
  }
}
