import type { UseFetchOptions } from 'nuxt/app'

/**
 * useFetch + $api (401 → 로그인, 에러 → toast)
 *   const { data, pending, refresh } = useApiFetch<User[]>('/api/users')
 */
export function useApiFetch<T>(url: string | (() => string), options: UseFetchOptions<T> = {}) {
  return useFetch(url, {
    ...options,
    $fetch: useNuxtApp().$api as typeof $fetch
  })
}
