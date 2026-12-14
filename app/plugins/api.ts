/**
 * API 호출 공통 처리: $api (= $fetch + 에러 처리)
 * - 401: 로그인 페이지로 이동 (돌아올 경로 포함)
 * - 그 밖의 에러: toast 로 알림 (요청마다 끌 수 있음: $api(url, { silent: true }))
 * - 서버(SSR)에서는 요청의 cookie 를 그대로 전달 → 로그인 상태로 API 호출
 */
declare module 'ofetch' {
  interface FetchOptions {
    /** true 면 에러 toast 를 띄우지 않음 */
    silent?: boolean
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  const requestFetch = useRequestFetch()
  const toast = useToast()
  const { auth } = useAppConfig()

  const api = requestFetch.create({
    async onResponseError({ response, options }) {
      if (response.status === 401) {
        const route = useRoute()
        if (route.path !== auth.loginPath) {
          await navigateTo({ path: auth.loginPath, query: { redirect: route.fullPath } })
        }
        return
      }
      if (options.silent || import.meta.server) return
      const data = response._data as { statusMessage?: string, message?: string } | undefined
      toast.add({
        color: 'error',
        icon: 'i-lucide-circle-alert',
        title: nuxtApp.$i18n.t('nuxtbase.api.requestFailed', { status: response.status }),
        description: data?.statusMessage || data?.message || response.statusText
      })
    }
  })

  return { provide: { api } }
})
