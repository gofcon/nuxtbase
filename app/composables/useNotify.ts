// Toast 는 @nuxt/ui 루트에서 export 되지 않아 useToast 의 add 인자 타입에서 꺼냄
type Toast = Parameters<ReturnType<typeof useToast>['add']>[0]

type NotifyOptions = Partial<Omit<Toast, 'title' | 'description'>>

/**
 * 알림 toast: 종류별 색과 아이콘을 한 곳에서 정함
 *   const notify = useNotify()
 *   notify.success(t('doc.saved'))
 *   notify.error(t('doc.saveFailed'), t('doc.tryAgain'))
 *   notify.fromError(err)                       // 오류 객체 → "작업에 실패했습니다" + 서버 문구
 *   notify.fromError(err, t('doc.saveFailed'))  // 제목 지정
 * - 아이콘: Nuxt UI 의 app.config ui.icons (success / error / warning / info) → 앱에서 바꿀 수 있음
 * - 세 번째 인자로 toast 옵션(duration, actions 등) 추가
 */
export function useNotify() {
  const toast = useToast()
  const appConfig = useAppConfig()
  const { $i18n } = useNuxtApp()

  const show = (color: 'success' | 'error' | 'warning' | 'info') =>
    (title: string, description?: string, options?: NotifyOptions) =>
      toast.add({ color, icon: appConfig.ui.icons[color], title, description, ...options })

  const error = show('error')

  return {
    success: show('success'),
    info: show('info'),
    warning: show('warning'),
    error,
    /** 오류 객체로 알림: 제목(기본 "작업에 실패했습니다") + 오류에서 꺼낸 문구 */
    fromError: (err: unknown, title?: string, options?: NotifyOptions) =>
      error(
        title ?? $i18n.t('nuxtbase.notify.failed'),
        toErrorMessage(err, $i18n.t('nuxtbase.notify.unknownError')),
        options
      )
  }
}
