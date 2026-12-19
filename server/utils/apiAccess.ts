export type PublicApiRoute = string | { path: string, methods?: string[] }

/** 항상 공개인 API: 로그인 엔드포인트, Nuxt 내부 API */
const ALWAYS_PUBLIC = ['/api/auth/', '/api/_']

/**
 * 로그인 없이 부를 수 있는 API 인지 (server/middleware/nuxtbase-auth.ts)
 * - '..' / '.' 이 든 경로는 공개로 보지 않음
 */
export function isPublicApiRoute(pathname: string, method: string, routes: readonly PublicApiRoute[] = []): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  if (path.split('/').some(segment => segment === '..' || segment === '.')) return false
  if (ALWAYS_PUBLIC.some(prefix => path.startsWith(prefix))) return true
  const upper = method.toUpperCase()
  return routes.some((route) => {
    const { path: pattern, methods } = typeof route === 'string' ? { path: route, methods: undefined } : route
    if (methods && !methods.some(m => m.toUpperCase() === upper)) return false
    if (pattern.endsWith('/**')) {
      const base = pattern.slice(0, -3)
      return path === base || path.startsWith(`${base}/`)
    }
    return path === pattern
  })
}
