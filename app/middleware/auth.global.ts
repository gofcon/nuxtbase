/**
 * 로그인 필요 페이지 보호
 * - definePageMeta({ auth: true }) 인 페이지는 로그인 안 했으면 로그인 페이지로 (돌아올 경로 포함)
 * - 로그인한 상태로 로그인 페이지에 오면 home 으로
 */
export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn } = useAuth()
  const { auth } = useAppConfig()

  if (to.meta.auth && !loggedIn.value) {
    return navigateTo({ path: auth.loginPath, query: { redirect: to.fullPath } })
  }
  if (to.path === auth.loginPath && loggedIn.value) {
    return navigateTo(safeRedirect(to.query.redirect, auth.home))
  }
})

declare module '#app' {
  interface PageMeta {
    /** true 면 로그인 필요 */
    auth?: boolean
  }
}
